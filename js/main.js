// Cerezini Arquitetura — interações da landing page
(function () {
  // Cabeçalho muda de fundo ao rolar
  var header = document.querySelector('.site-header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu do celular
  var toggle = document.querySelector('.menu-toggle');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('menu-open'));
    });
    document.querySelectorAll('.mobile-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  // Animações de entrada
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Vídeo dos projetos: toca sem som quando aparece na tela e pausa quando sai
  var video = document.querySelector('.showreel-video');
  if (video) {
    var player = video.closest('.showreel-player');
    var controls = player.querySelector('.showreel-controls');
    var playBtn = player.querySelector('[data-video="play"]');
    var soundBtn = player.querySelector('[data-video="sound"]');
    var soundLabel = soundBtn.querySelector('.showreel-sound-label');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduceMotion; // quem prefere menos movimento aperta o play

    video.removeAttribute('controls');
    controls.hidden = false;

    function syncPlay() {
      player.classList.toggle('is-paused', video.paused);
      playBtn.setAttribute('aria-label', video.paused ? 'Reproduzir vídeo' : 'Pausar vídeo');
    }
    function syncSound() {
      player.classList.toggle('is-unmuted', !video.muted);
      var txt = video.muted ? 'Ativar som' : 'Silenciar';
      soundLabel.textContent = txt;
      soundBtn.setAttribute('aria-label', txt);
    }
    function tryPlay() {
      var p = video.play();
      if (p && p.catch) p.catch(syncPlay);
    }
    function togglePlay() {
      if (video.paused) { userPaused = false; tryPlay(); }
      else { userPaused = true; video.pause(); }
    }

    video.addEventListener('play', syncPlay);
    video.addEventListener('pause', syncPlay);
    video.addEventListener('click', togglePlay);
    playBtn.addEventListener('click', togglePlay);
    soundBtn.addEventListener('click', function () {
      video.muted = !video.muted;
      if (!video.muted && video.paused) { userPaused = false; tryPlay(); }
      syncSound();
    });
    syncPlay();
    syncSound();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && !userPaused) tryPlay();
        else if (!visible && !video.paused) video.pause();
      }, { threshold: 0.35 }).observe(video);
    } else if (!userPaused) {
      tryPlay();
    }
  }

  // Ano atual no rodapé
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  // Formulário: monta a mensagem e abre o WhatsApp
  var form = document.getElementById('form-contato');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var nome = (d.get('nome') || '').toString().trim();
      var tel = (d.get('telefone') || '').toString().trim();
      if (!nome || !tel) {
        form.querySelector(!nome ? '[name=nome]' : '[name=telefone]').focus();
        return;
      }
      var texto = 'Olá! Meu nome é ' + nome + '.\n' +
        'Tenho interesse em: ' + d.get('tipo') + '.\n' +
        (d.get('mensagem') ? d.get('mensagem') + '\n' : '') +
        'Meu contato: ' + tel;
      window.open('https://wa.me/5513997605033?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
  }
})();
