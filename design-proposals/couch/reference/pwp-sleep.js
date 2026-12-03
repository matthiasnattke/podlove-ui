/* Schlaftimer für den Podlove Web Player 5 (Vorlage pwp-couch.html, Knopf .couch-sleep).
   Läuft in der Seite und steuert den iFrame des Players (gleiche Herkunft). Jeder Tipp schaltet weiter:
   aus, 15, 30, 45, 60 Minuten, Ende des Kapitels. Die Zeit läuft nur während der Wiedergabe.
   Am Ende wird die Lautstärke sanft heruntergeregelt, dann pausiert der Player wie per Knopf. */
window.cbSleep = function (d) {
	var b = d.querySelector('.couch-sleep');
	if (!b || b.getAttribute('data-ready')) {
		return;
	}
	b.setAttribute('data-ready', '1');
	var steps = [0, 15, 30, 45, 60, -1];
	var i = 0;
	var left = 0;
	var chap = '';
	var fading = false;
	var label = b.querySelector('.couch-sleep-label');
	var en = /^en/i.test(document.documentElement.lang || '');
	var chapter = function () {
		var c = d.querySelector('.couch-now');
		return c ? c.textContent.trim() : '';
	};
	var show = function () {
		b.classList.toggle('is-on', steps[i] !== 0);
		if (!steps[i]) {
			label.textContent = '';
			b.setAttribute('aria-label', en ? 'Sleep timer: off' : 'Schlaftimer: aus');
		} else if (steps[i] < 0) {
			label.textContent = en ? 'End of chapter' : 'Kapitelende';
			b.setAttribute('aria-label', en ? 'Sleep timer: at the end of the chapter' : 'Schlaftimer: am Ende des Kapitels');
		} else {
			var m = Math.floor(left / 60);
			var s = Math.floor(left % 60);
			label.textContent = m + ':' + (s < 10 ? '0' : '') + s;
			var r = Math.max(1, Math.ceil(left / 60));
			b.setAttribute('aria-label', en ? 'Sleep timer: ' + r + (r === 1 ? ' minute' : ' minutes') + ' left' : 'Schlaftimer: noch ' + r + (r === 1 ? ' Minute' : ' Minuten'));
		}
	};
	var stop = function (ticks) {
		var a = d.querySelector('audio');
		var v = a ? a.volume : 1;
		var k = 0;
		fading = true;
		var t = setInterval(function () {
			k++;
			if (a) {
				a.volume = Math.max(0, v * (1 - k / ticks));
			}
			if (k >= ticks) {
				clearInterval(t);
				var p = d.getElementById('play-button--pause');
				if (p) {
					p.click();
				}
				setTimeout(function () {
					if (a) {
						a.volume = v;
					}
					fading = false;
				}, 500);
				i = 0;
				show();
			}
		}, 400);
	};
	b.addEventListener('click', function () {
		if (fading) {
			return;
		}
		i = (i + 1) % steps.length;
		left = steps[i] > 0 ? steps[i] * 60 : 0;
		chap = chapter();
		show();
	});
	setInterval(function () {
		if (!steps[i] || fading || !d.getElementById('play-button--pause')) {
			return;
		}
		if (steps[i] < 0) {
			var c = chapter();
			if (!chap) {
				chap = c;
			} else if (c && c !== chap) {
				stop(4);
			}
			return;
		}
		left -= 1;
		show();
		if (left <= 0) {
			stop(20);
		}
	}, 1000);
};
