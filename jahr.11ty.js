const Twitter = require("./src/twitter");
const dataSource = require("./src/DataSource");

const TWEETS_PRO_SEITE = 50;

/* Eine Übersicht je Jahr, ältester Tweet zuerst, mit Retweets, Antworten und Erwähnungen */
class Jahr extends Twitter {
	async data() {
		let seiten = [];
		for(let { jahr, tweets } of await dataSource.getTweetsByYear()) {
			let anzahlSeiten = Math.ceil(tweets.length / TWEETS_PRO_SEITE);
			for(let nr = 1; nr <= anzahlSeiten; nr++) {
				seiten.push({
					jahr,
					nr,
					anzahlSeiten,
					anzahlTweets: tweets.length,
					tweets: tweets.slice((nr - 1) * TWEETS_PRO_SEITE, nr * TWEETS_PRO_SEITE),
				});
			}
		}

		return {
			seiten,
			pagination: {
				data: "seiten",
				size: 1,
				alias: "seite"
			},
			layout: "layout.11ty.js",
			permalink: data => this.getUrl(data.seite.jahr, data.seite.nr),
		};
	}

	getUrl(jahr, nr) {
		return nr === 1 ? `/jahr/${jahr}/` : `/jahr/${jahr}/${nr}/`;
	}

	renderNav({ jahr, nr, anzahlSeiten }) {
		if(anzahlSeiten === 1) {
			return "";
		}
		return `<ul class="seiten-nav">
			<li>${nr > 1 ? `<a href="${this.getUrl(jahr, nr - 1)}">⇠ Ältere</a>` : "⇠ Ältere"}</li>
			<li>Seite ${nr} von ${anzahlSeiten}</li>
			<li>${nr < anzahlSeiten ? `<a href="${this.getUrl(jahr, nr + 1)}">Neuere ⇢</a>` : "Neuere ⇢"}</li>
		</ul>`;
	}

	async render({ seite }) {
		let tweetHtml = await Promise.all(seite.tweets.map(tweet => this.renderTweet(tweet)));
		let nav = this.renderNav(seite);

		return `<h2>${seite.jahr}: ${seite.anzahlTweets.toLocaleString("de-DE")} Tweet${seite.anzahlTweets !== 1 ? "s" : ""}</h2>
		${nav}
		<ol class="tweets tweets-linear-list h-feed hfeed">
			${tweetHtml.join("")}
		</ol>
		${nav}`;
	}
}

module.exports = Jahr;
