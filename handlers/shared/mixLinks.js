const MIX_LINKS = {
	"1": "https://www.uplooder.net/f/tl/6/7cc5cb1ac95c318668e2ea8472ef606c/Dj-Ra_s_s-podcast-in-the-house-persian-mix.mp3",
	"2": "https://www.youtube.com/watch?v=eCz7PkAJnn4&t=3s",
	"d": "https://open.spotify.com/playlist/37i9dQZF1DXc6IFF23C9jj",
	"re": "https://www.youtube.com/watch?v=NX7BqdQ1KeU&list=PLYUn4YaogdahwfEkuu5V14gYtTqODx7R2",
	"ro": "https://open.spotify.com/playlist/37i9dQZF1DWXRqgorJj26U",
	"o": "https://www.youtube.com/watch?v=iFOAJ12lDDU&list=PLYUn4YaogdahPQPTnBGCrytV97h8ABEav",
	"g": "https://open.spotify.com/playlist/4a54P2VHy30WTi7gix0KW6",
	"cha": "https://www.youtube.com/playlist?list=PLMC9KNkIncKvYin_USF1qoJQnIyMAfRxl",
	"chi": "https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6",
	"j": "https://open.spotify.com/playlist/37i9dQZF1DXbITWG1ZJKYt",
	"b": "https://open.spotify.com/playlist/37i9dQZF1DXd9rSDyQguIk",
	"s": "https://open.spotify.com/playlist/6xGLprv9fmlMgeAMpW0x51",
	"ma": "https://www.youtube.com/watch?v=WvMc5_RbQNc&list=PLYUn4Yaogdagvwe69dczceHTNm0K_ZG3P",
	"me": "https://open.spotify.com/playlist/37i9dQZF1DX9qNs32fujYe",
	"h": "https://open.spotify.com/playlist/37i9dQZF1DX9qNs32fujYe",
};

const SLASH_MIX_LINKS = {
	...MIX_LINKS,
	"n": "https://open.spotify.com/playlist/7sZbq8QGyMnhKPcLJvCUFD",
	"p": "https://open.spotify.com/playlist/37i9dQZF1DXc6IFF23C9jj",
};

const DEFAULT_MIX_LINK = "https://open.spotify.com/playlist/37i9dQZF1DXc6IFF23C9jj";

const RADIO_LINKS = {
	"1": "http://www.radiofaaz.com:8000/radiofaaz",
	"2": "http://rj1.rjstream.com",
	"3": "http://appavang.flashmediacast.com:1935/Appavang/livestream/playlist.m3u8",
};

function resolveMixLink(arg, linkMap) {
	if (!arg) return DEFAULT_MIX_LINK;
	const lower = arg.toLowerCase();
	const prefixes = Object.keys(linkMap).sort((a, b) => b.length - a.length);
	for (const prefix of prefixes) {
		if (lower.startsWith(prefix)) return linkMap[prefix];
	}
	return DEFAULT_MIX_LINK;
}

module.exports = {
	MIX_LINKS,
	SLASH_MIX_LINKS,
	DEFAULT_MIX_LINK,
	RADIO_LINKS,
	resolveMixLink,
};
