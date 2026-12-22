// 株式会社ニシテック TOPページ

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('menuBtn');
  const gnav = document.getElementById('gnav');
  const fixedCta = document.getElementById('fixedCta');

  // ---- スマホメニューの開閉 ----
  const closeMenu = () => {
    menuBtn.classList.remove('is-open');
    gnav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
  };

  menuBtn.addEventListener('click', () => {
    const open = !gnav.classList.contains('is-open');
    if (!open) return closeMenu();
    menuBtn.classList.add('is-open');
    gnav.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
  });

  // メニュー内のリンクを押したら閉じる
  gnav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  // ---- スクロールでヘッダーに影 / 下部ボタンを表示 ----
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    fixedCta.classList.toggle('is-show', y > 400);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- 画面に入ったらふわっと表示 ----
  const targets = document.querySelectorAll('.fade');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }

  // ---- フッターの年号 ----
  document.getElementById('year').textContent = new Date().getFullYear();
});
