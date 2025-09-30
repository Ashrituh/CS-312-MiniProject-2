const express = require("express");
const axios = require("axios");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const JOKE_API_BASE_URL = "https://v2.jokeapi.dev";
const FACT_API_BASE_URL =
    "https://uselessfacts.jsph.pl/random.json?language=en";

app.get("/", (req, res) => {
    res.render("index", {
        title: "Personalized Joke Generator",
        error: null,
    });
});

app.post("/get-joke", async (req, res) => {
    try {
        const {
            userName,
            category = "Any",
            safeMode = "off",
            jokeType = "Any",
            blacklistFlags = [],
        } = req.body;

        let apiUrl = `${JOKE_API_BASE_URL}/joke/${category}`;

        const params = [];

        if (safeMode === "on") {
            params.push("safe-mode");
        }

        if (jokeType !== "Any") {
            params.push(`type=${jokeType}`);
        }

        if (blacklistFlags && blacklistFlags.length > 0) {
            const flagsString = blacklistFlags.join(",");
            params.push(`blacklistFlags=${flagsString}`);
        }

        if (userName && userName.trim() !== "") {
            params.push(`contains=${encodeURIComponent(userName)}`);
        }

        if (params.length > 0) {
            apiUrl += "?" + params.join("&");
        }

        console.log("Fetching joke from:", apiUrl);

        const jokeResponse = await axios.get(apiUrl);
        const jokeData = jokeResponse.data;

        let personalizedJoke = jokeData;
        if (userName && userName.trim() !== "") {
            if (jokeData.type === "single") {
                personalizedJoke.joke = `Hey ${userName}! Here's a joke for you: ${jokeData.joke}`;
            } else if (jokeData.type === "twopart") {
                personalizedJoke.setup = `${userName}, listen to this: ${jokeData.setup}`;
            }
        }

        let funFact = null;
        try {
            const factResponse = await axios.get(FACT_API_BASE_URL);
            funFact = factResponse.data.text;
        } catch (factError) {
            console.error("Error fetching fun fact:", factError.message);
            funFact = null;
        }

        res.render("joke", {
            title: "Your Personalized Joke",
            userName: userName || "Friend",
            joke: personalizedJoke,
            funFact: funFact,
            category: category,
            error: null,
        });
    } catch (error) {
        console.error("Error fetching joke:", error.message);

        let errorMessage = "Sorry, we couldn't fetch a joke at this time.";

        if (error.response) {
            if (error.response.status === 404) {
                errorMessage =
                    "No jokes found with your criteria. Try different settings!";
            } else if (error.response.status === 429) {
                errorMessage =
                    "Too many requests. Please wait a moment and try again.";
            }
        }

        res.render("index", {
            title: "Personalized Joke Generator",
            error: errorMessage,
        });
    }
});

app.get("/category/:categoryName", async (req, res) => {
    try {
        const { categoryName } = req.params;
        const validCategories = [
            "Programming",
            "Misc",
            "Dark",
            "Pun",
            "Spooky",
            "Christmas",
        ];

        if (!validCategories.includes(categoryName)) {
            return res.render("index", {
                title: "Personalized Joke Generator",
                error: "Invalid category selected. Please choose from the available categories.",
            });
        }

        const apiUrl = `${JOKE_API_BASE_URL}/joke/${categoryName}?safe-mode`;
        const response = await axios.get(apiUrl);

        res.render("joke", {
            title: `${categoryName} Jokes`,
            userName: "Friend",
            joke: response.data,
            funFact: null,
            category: categoryName,
            error: null,
        });
    } catch (error) {
        console.error("Error:", error.message);
        res.render("index", {
            title: "Personalized Joke Generator",
            error: "Could not fetch jokes from this category. Please try again.",
        });
    }
});

app.get("/fun-facts", async (req, res) => {
    try {
        const response = await axios.get(FACT_API_BASE_URL);
        res.render("facts", {
            title: "Fun Facts",
            fact: response.data.text,
            source: response.data.source_url,
        });
    } catch (error) {
        console.error("Error fetching fun fact:", error.message);
        res.redirect("/");
    }
});

app.use((req, res) => {
    res.status(404).render("index", {
        title: "Personalized Joke Generator",
        error: "404 - Page not found. Try getting a joke instead!",
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
});
