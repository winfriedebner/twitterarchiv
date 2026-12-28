// Macht aus der tweets.js des Twitter-Archivs eine Datei, die Tweetback lesen kann.
const fs = require("fs");
const file = "database/tweets.js";

const raw = fs.readFileSync(file, "utf8");
let tweets = JSON.parse(raw.slice(raw.indexOf("[")));
console.log(`${tweets.length} Tweets im Archiv`);

if (process.env.NUR_EIGENE_TWEETS === "ja") {
	tweets = tweets.filter(({ tweet }) => !/^RT:? /.test(tweet.full_text));
	console.log(`${tweets.length} eigene Tweets nach dem Weglassen der Retweets`);
}

fs.writeFileSync(file, `module.exports = ${JSON.stringify(tweets)};\n`);
