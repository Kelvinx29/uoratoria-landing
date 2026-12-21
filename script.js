// Minimal site JS: mobile menu, smooth scroll, and Swiper init

// Smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // close mobile menu if open
      const nav = document.querySelector('.nav-links');
      const menu = document.querySelector('.menu-toggle');
      if (nav && nav.classList.contains('active')) {
        nav.classList.remove('active');
        if (menu) menu.textContent = '☰';
      }
    }
  });
});

// Mobile menu toggle
function initMenuToggle() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('active');
      toggle.textContent = nav.classList.contains('active') ? '✕' : '☰';
    });
  }
}

function initSwiper() {
  // Init Swiper carousel (if library loaded)
  if (window.Swiper) {
    try {
      new Swiper('.carousel-swiper', {
        loop: true,
        autoplay: { delay: 4000, disableOnInteraction: false },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        slidesPerView: 1,
        spaceBetween: 16,
        breakpoints: {
          768: { slidesPerView: 1 },
          1024: { slidesPerView: 1 }
        }
      });
    } catch (err) {
      console.warn('Swiper init failed:', err);
    }
  }
}

// function to scroll to actions
function scrollToActions() {
  const acciones = document.getElementById('accionesFinales');
  if (acciones) {
    acciones.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// helper to send data to either PHP or Node backend
async function postRegister(data) {
  const endpoints = ['/api/register.php', '/api/register'];
  for (const url of endpoints) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (response.ok) return true;
      if (response.status === 404) continue;
      const text = await response.text();
      console.warn('Register endpoint', url, 'failed:', response.status, text);
    } catch (err) {
      console.warn('Register endpoint', url, 'error:', err);
    }
  }
  return false;
}

async function sendFinalAction(deseo, dia = null, hora = null, mensaje = '') {
  if (!window.registroData) return false;
  return postRegister({
    nombre: window.registroData.nombre,
    correo: window.registroData.email,
    telefono: window.registroData.telefono,
    tipo_cliente: window.registroData.tipo_cliente,
    deseo,
    dia,
    hora,
    mensaje
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMenuToggle();
  initSwiper();

  // existing lead capture form
  const leadForm = document.getElementById('leadForm');
  if (leadForm) {
    leadForm.addEventListener('submit', async e => {
      e.preventDefault();
      const nombre = document.getElementById('nombre').value;
      const email = document.getElementById('email').value;
      const telefono = document.getElementById('telefono').value;
      try {
        const ok = await postRegister({
          nombre,
          correo: email,
          telefono,
          tipo_cliente: '',
          deseo: 'info',
          dia: null,
          hora: null,
          mensaje: ''
        });
        if (!ok) throw new Error('No se pudo enviar la solicitud');
        alert('¡Gracias! tus datos fueron enviados.');
        leadForm.reset();
      } catch (err) {
        console.error('Error enviando lead', err);
        alert('Ocurrió un error, intenta nuevamente.');
      }
    });
  }

  // registro page form logic (simplified)
  const registroForm = document.getElementById('registroForm');
  if (registroForm) {
    const videoContainer = document.getElementById('videoContainer');
    const accionesFinales = document.getElementById('accionesFinales');
    const btnFinalInfo = document.getElementById('btnFinalInfo');
    const btnFinalAgendar = document.getElementById('btnFinalAgendar');
    window.registroData = null;

    // when top form is submitted, simply save basic info and unlock video
    registroForm.addEventListener('submit', async e => {
      e.preventDefault();
      const nombre = document.getElementById('nombre').value.trim();
      const email = document.getElementById('email').value.trim();
      const telefono = document.getElementById('telefono').value.trim();
      const tipo_cliente = document.getElementById('tipo_cliente').value;

      // validations
      const namePattern = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
      if (!namePattern.test(nombre)) {
        alert('El nombre solo puede contener letras y espacios.');
        return;
      }
      if (!email.includes('@')) {
        alert('Ingresa un correo válido que contenga @');
        return;
      }
      const phonePattern = /^\d{8}$/;
      if (!phonePattern.test(telefono)) {
        alert('El teléfono debe ser exactamente 8 dígitos numéricos.');
        return;
      }

      window.registroData = { nombre, email, telefono, tipo_cliente };

      // Unlock the video + actions and keep the user info in memory.
      // The data will be sent to the server only after the user selects one of the final actions.
      if (videoContainer) {
        videoContainer.style.display = 'block';
        videoContainer.classList.remove('locked');
      }
      if (accionesFinales) accionesFinales.style.display = 'block';
      if (btnFinalInfo) btnFinalInfo.classList.remove('disabled');
      if (btnFinalAgendar) btnFinalAgendar.classList.remove('disabled');
      const scrollInd = document.getElementById('scrollIndicator');
      if (scrollInd) scrollInd.style.display = 'block';
      registroForm.reset();
      registroForm.style.display = 'none';
    });


    function ensureRegistered() {
      if (!window.registroData) {
        alert('Por favor regístrate primero para usar este botón.');
        const registroSection = document.getElementById('registro');
        if (registroSection) {
          registroSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return false;
      }
      return true;
    }

    if (btnFinalInfo) {
      btnFinalInfo.addEventListener('click', async () => {
        if (!ensureRegistered()) return;
        await sendFinalAction('info');
        alert('Gracias. Pronto recibirás más información.');
      });
    }
    if (btnFinalAgendar) {
      btnFinalAgendar.addEventListener('click', () => {
        if (!ensureRegistered()) return;
        // show modal instead of prompt
        const modal = document.getElementById('scheduleModal');
        if (modal) {
          // ensure modal is a direct child of the body to avoid stacking context issues
          if (modal.parentElement !== document.body) {
            document.body.appendChild(modal);
          }
          modal.style.display = 'flex';
        }
      });
    }
  }

  // modal handling
  const modal = document.getElementById('scheduleModal');
  const closeBtn = document.querySelector('.close-modal');

  // Set min date to today and step to 15 minutes for better UX
  const modalDia = document.getElementById('modalDia');
  const modalHora = document.getElementById('modalHora');
  if (modalDia) {
    const today = new Date().toISOString().split('T')[0];
    modalDia.setAttribute('min', today);
  }
  if (modalHora) {
    modalHora.setAttribute('step', '900');
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (modal) modal.style.display = 'none';
    });
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.style.display = 'none';
    });
  }

  // confirm schedule
  const confirmBtn = document.getElementById('confirmSchedule');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', async () => {
      const dia = document.getElementById('modalDia').value;
      const hora = document.getElementById('modalHora').value;
      if (!dia || !hora) {
        alert('Por favor, selecciona día y hora.');
        return;
      }
      const nombre = window.registroData?.nombre || '';
      const tipo = window.registroData?.tipo_cliente || '';
      const mensaje = `Buenas, soy ${nombre}${tipo ? ' (' + tipo + ')' : ''}. Quiero agendar mi clase el ${dia} a las ${hora}.`;
      // assuming registroData is available from earlier
      if (window.registroData) {
        const ok = await sendFinalAction('agendar', dia, hora, mensaje);
        if (!ok) {
          alert('No se pudo guardar tu solicitud. Verifica tu conexión e inténtalo de nuevo.');
          return;
        }
        const encoded = encodeURIComponent(mensaje);
        window.location.href = `https://wa.me/50764133253?text=${encoded}`;
      }
      if (modal) modal.style.display = 'none';
    });
  }
});