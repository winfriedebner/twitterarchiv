const Twitter = require("./src/twitter");
const dataSource = require("./src/DataSource");

/* Alle Tweets der Reihe nach, neueste zuerst, mit Retweets, Antworten und Erwähnungen */
class Alle extends Twitter {
	async data() {
		return {
			tweets: await dataSource.getAllTweets(),
			pagination: {
				data: "tweets",
				size: 50,
				before: (paginationData) => Array.from(paginationData).sort((a, b) => b.date - a.date),
				alias: "seite"
			},
			layout: "layout.11ty.js",
			permalink: data => data.pagination.pageNumber === 0 ? "/alle/" : `/alle/${data.pagination.pageNumber + 1}/`,
		};
	}

	renderNav({ pageNumber, hrefs, previousPageHref, nextPageHref }) {
		return `<ul class="tweets-nav">
			<li>${previousPageHref ? `<a href="${previousPageHref}">⇠ Neuere</a>` : "⇠ Neuere"}</li>
			<li>Seite ${pageNumber + 1} von ${hrefs.length}</li>
			<li>${nextPageHref ? `<a href="${nextPageHref}">Ältere ⇢</a>` : "Ältere ⇢"}</li>
		</ul>`;
	}

	async render(data) {
		let tweetHtml = await Promise.all(data.seite.map(tweet => this.renderTweet(tweet)));
		let nav = this.renderNav(data.pagination);

		return `<h2>Alle Tweets mit Retweets</h2>
		${nav}
		<ol class="tweets tweets-linear-list h-feed hfeed">
			${tweetHtml.join("")}
		</ol>
		${nav}`;
	}
}

module.exports = Alle;
