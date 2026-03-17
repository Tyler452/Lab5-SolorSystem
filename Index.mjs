import express from 'express';
import fetch from 'node-fetch';

const planets = (await import('npm-solarsystem')).default;
const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));

const pixabayUrl = "https://pixabay.com/api/?key=5589438-47a0bca778bf23fc2e8c5bf3e&per_page=100&orientation=horizontal&q=solar system";
const additionalBodies = {
    Asteroids: {
        description: "Asteroids are rocky leftovers from the early solar system that mostly orbit between Mars and Jupiter.",
        def: "These small bodies can be metallic or rocky and sometimes pass close to Earth.",
        distanceFromSun: "2 - 3.2 AU",
        yearLength: "3 - 6 Earth years",
        oneEarthDay: "Varies",
        moons: "None",
        websiteLink: "https://solarsystem.nasa.gov/asteroids-comets-and-meteors/asteroids/overview/",
        radius: "Up to 329 miles (Ceres)",
        image: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=800&q=80"
    },
    Comets: {
        description: "Comets are icy visitors from the Kuiper Belt or Oort Cloud that form glowing tails near the Sun.",
        def: "They are made of dust and frozen gases that vaporize when heated.",
        distanceFromSun: "Highly elliptical orbits",
        yearLength: "Years to millennia",
        oneEarthDay: "Unknown",
        moons: "None",
        websiteLink: "https://solarsystem.nasa.gov/asteroids-comets-and-meteors/comets/overview/",
        radius: "Few miles across",
        image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80"
    }
};

function pickRandomImage(hits = []) {
    if (!Array.isArray(hits) || hits.length === 0) {
        return null;
    }
    const index = Math.floor(Math.random() * hits.length);
    return hits[index].webformatURL;
}

app.get('/', async (req, res) => {
    try {
        const response = await fetch(pixabayUrl);
        if (!response.ok) {
            throw new Error("Error accessing API endpoint");
        }
        const randomData = await response.json();
        const randomImage = pickRandomImage(randomData.hits);
        res.render('home.ejs', { randomImage, podDate: new Date().toISOString().split('T')[0] });
    } catch (err) {
        console.error("Home route error", err.message);
        res.render('home.ejs', { randomImage: null, podDate: new Date().toISOString().split('T')[0] });
    }
});

app.get('/planetInfo', (req, res) => {
    let planet = req.query.planet || 'Mercury';
    let planetInfo;

    if (additionalBodies[planet]) {
        planetInfo = additionalBodies[planet];
    } else if (planets[`get${planet}`]) {
        planetInfo = planets[`get${planet}`]();
    } else {
        planet = 'Mercury';
        planetInfo = planets.getMercury();
    }

    res.render('planet.ejs', { planetInfo, planet });
});

app.get('/astroid', (req, res) => {
    let planet = req.query.planet || 'Mercury';
    let planetInfo = planets[`get${planet}`] ? planets[`get${planet}`]() : planets.getMercury();
    res.render('planet.ejs', { planetInfo, planet });
});

app.get('/comet', (req, res) => {
    let planet = req.query.planet || 'Mercury';
    let planetInfo = planets[`get${planet}`] ? planets[`get${planet}`]() : planets.getMercury();
    res.render('planet.ejs', { planetInfo, planet });
});


app.get('/nasaPod', async (req, res) => {
        let today = new Date().toISOString().split('T')[0];
        let nasaPodUrl = `https://api.nasa.gov/planetary/apod?api_key=9mUzIkhlZCZaOoMfspg7jMmwZCZ4LiRHtkgkambD&date=${today}`;
        try {
            const response =  await fetch(nasaPodUrl);
            if (!response.ok) {
                throw new Error("Error accessing API endpoint")
            }
            const data =  await response.json();
            res.render('nasaPod.ejs', { data, podDate: today });
        } catch (err) {
            console.error("NASA route error", err.message);
            res.render('nasaPod.ejs', { data: null, podDate: today });
        }
    }
   

);


app.listen(PORT, () => {
    console.log(`server started on port ${PORT}`);
});
