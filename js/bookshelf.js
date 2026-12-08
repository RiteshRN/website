/* Bookshelf: a spine selects a book.
   The book turns to show its cover.
   Its title and author show below the shelf.
   Without JS the page falls back to a plain list. */
(function () {
  var spines = document.querySelectorAll('.book[data-idx]');
  var entries = document.querySelectorAll('.book-log .entry');
  var log = document.querySelector('.book-log');
  if (!spines.length || !log) return;
  log.classList.add('shelf-mode');

  function select(i) {
    try { localStorage.setItem('last-book', i); } catch (e) {}
    for (var j = 0; j < entries.length; j++) {
      if (j === i) {
        entries[j].setAttribute('open', '');
      } else {
        entries[j].removeAttribute('open');
      }
    }
    for (var k = 0; k < spines.length; k++) {
      spines[k].classList.toggle(
        'active', +spines[k].dataset.idx === i);
    }
    center(i);
  }

  /* Scrolls the shelf so that book i's cover is in the middle.
     Every book to the left of book i shows only its spine, so
     we add up those spines to find where the cover starts. */
  function center(i) {
    var scroller = document.querySelector('.shelf-scroll');
    var shelf = document.querySelector('.shelf');
    if (!scroller || !shelf) return;
    var style = getComputedStyle(shelf);
    var gap = parseFloat(style.columnGap);
    var wide = parseFloat(style.getPropertyValue('--wide'));
    var left = parseFloat(style.paddingLeft);
    for (var j = 0; j < i; j++) {
      var thick = spines[j].style.getPropertyValue('--thick');
      left += parseFloat(thick) + gap;
    }
    scroller.scrollTo({
      left: left + wide / 2 - scroller.clientWidth / 2,
      behavior: 'smooth'
    });
  }

  for (var i = 0; i < spines.length; i++) {
    (function (sp) {
      sp.addEventListener('click', function () {
        select(+sp.dataset.idx);
      });
      sp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(+sp.dataset.idx);
        }
      });
    })(spines[i]);
  }

  var saved = 0;
  try {
    saved = parseInt(localStorage.getItem('last-book'), 10);
  } catch (e) {}
  if (!(saved >= 0 && saved < entries.length)) saved = 0;
  select(saved);

  /* arrow buttons page the shelf; dim at the ends */
  var scroller = document.querySelector('.shelf-scroll');
  var prev = document.querySelector('.shelf-nav.prev');
  var next = document.querySelector('.shelf-nav.next');
  if (scroller && prev && next) {
    var page = function (dir) {
      scroller.scrollBy({
        left: dir * scroller.clientWidth * 0.6,
        behavior: 'smooth'
      });
    };
    prev.addEventListener('click', function () { page(-1); });
    next.addEventListener('click', function () { page(1); });
    var edges = function () {
      var max = scroller.scrollWidth - scroller.clientWidth;
      var x = scroller.scrollLeft;
      prev.toggleAttribute('disabled', x <= 4);
      next.toggleAttribute('disabled', x >= max - 4);
    };
    scroller.addEventListener('scroll', edges);
    addEventListener('resize', edges);
    edges();
  }
})();
