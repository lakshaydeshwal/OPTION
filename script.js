/* ========================================
   OPTIONS — Premium Luxury Perfume Website
   script.js
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ─── PRELOADER ────────────────────────
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('hidden'), 1800);
  });
  if (document.readyState === 'complete') {
    setTimeout(() => preloader.classList.add('hidden'), 1800);
  }

  // ─── HERO IMAGE DETECTION ─────────────
  const desktopImg = document.querySelector('.hero-img-desktop');
  const mobileImg = document.querySelector('.hero-img-mobile');

  function handleHeroImage() {
    if (window.innerWidth <= 768) {
      desktopImg.classList.remove('active');
      mobileImg.classList.add('active');
    } else {
      mobileImg.classList.remove('active');
      desktopImg.classList.add('active');
    }
  }
  handleHeroImage();
  window.addEventListener('resize', handleHeroImage);

  // ─── NAVBAR SCROLL ────────────────────
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 120) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  });

  // ─── MOBILE NAV TOGGLE ────────────────
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('open');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navMenu.classList.remove('open');
    });
  });

  // ─── PARALLAX EFFECT ──────────────────
  const heroBg = document.querySelector('.hero-bg');
  document.addEventListener('mousemove', (e) => {
    if (window.innerWidth <= 768) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 15;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    heroBg.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
  });

  // ─── SCROLL REVEAL ────────────────────
  const revealElements = document.querySelectorAll(
    '.section-tag, .section-title, .section-subtitle, .about-text, .stat-item, .service-card, .analyzer-cta-card'
  );
  revealElements.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('revealed');
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => revealObserver.observe(el));

  // ─── COUNTER ANIMATION ────────────────
  const statNumbers = document.querySelectorAll('.stat-number');
  let countersStarted = false;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersStarted) {
        countersStarted = true;
        statNumbers.forEach(num => {
          const target = +num.getAttribute('data-target');
          const step = target / (2000 / 16);
          let current = 0;
          const timer = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(timer); }
            num.textContent = Math.floor(current);
          }, 16);
        });
      }
    });
  }, { threshold: 0.5 });

  const statsSection = document.querySelector('.about-stats');
  if (statsSection) counterObserver.observe(statsSection);

  // ─── FULL-SCREEN ANALYZER MODAL ───────
  const modal = document.getElementById('analyzerModal');
  const openBtn = document.getElementById('openAnalyzerBtn');
  const closeBtn = document.getElementById('modalCloseBtn');
  const modalQuestions = document.getElementById('modalQuestions');
  const modalLoading = document.getElementById('modalLoading');
  const modalResult = document.getElementById('modalResult');
  const modalAnalyzeBtn = document.getElementById('modalAnalyzeBtn');
  const mqAnalyzeWrapper = document.getElementById('mqAnalyzeWrapper');
  const reanalyzeBtn = document.getElementById('reanalyzeBtn');

  const mqBlocks = document.querySelectorAll('.mq-block');
  const mqBtns = document.querySelectorAll('.mq-btn');
  const answers = {};
  let totalQuestions = 10;

  function openModal() {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Reset everything
    modalResult.classList.remove('active');
    modalLoading.classList.remove('active');
    document.getElementById('loadingBar').style.width = '0%';
    document.getElementById('loadingPercent').textContent = '0%';
    document.getElementById('foundTags').innerHTML = '';
    document.getElementById('aiFoundNotes').classList.remove('visible');
    document.querySelectorAll('.ai-step').forEach(s => s.classList.remove('active', 'done'));
    Object.keys(answers).forEach(k => delete answers[k]);
    mqBtns.forEach(b => b.classList.remove('selected'));
    mqBlocks.forEach(b => b.classList.remove('active'));
    mqBlocks[0].classList.add('active');
    updateProgressBar(mqBlocks[0]);
    mqAnalyzeWrapper.classList.remove('active');
    modalQuestions.style.display = 'block';
  }

  // Open modal from section CTA
  openBtn.addEventListener('click', openModal);

  // Open modal from hero button
  const heroBtn = document.getElementById('heroDiscoverBtn');
  if (heroBtn) heroBtn.addEventListener('click', openModal);

  // Close modal
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Show first question
  mqBlocks[0].classList.add('active');
  updateProgressBar(mqBlocks[0]);

  function updateProgressBar(block) {
    const step = +block.dataset.step;
    const pct = ((step - 1) / totalQuestions) * 100;
    const bar = block.querySelector('.mq-bar');
    if (bar) bar.style.width = pct + '%';
  }

  // Handle option clicks
  mqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.mq-block');
      const step = +block.dataset.step;
      const value = btn.dataset.value;

      block.querySelectorAll('.mq-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      answers[step] = value;

      setTimeout(() => {
        block.classList.remove('active');

        if (step < totalQuestions) {
          const next = mqBlocks[step];
          next.classList.add('active');
          updateProgressBar(next);
        } else {
          // All answered — show analyze button
          mqAnalyzeWrapper.classList.add('active');
          // Final progress bar
          const lastBar = mqAnalyzeWrapper.closest('.modal-inner')
            ? null : null;
        }
      }, 400);
    });
  });

  // Analyze button in modal
  modalAnalyzeBtn.addEventListener('click', () => {
    modalQuestions.style.display = 'none';
    mqAnalyzeWrapper.classList.remove('active');
    modalLoading.classList.add('active');
    runAIAnalysis();
  });

  // Note pool that appears based on answers
  const notePool = {
    woody:  ['Oud', 'Cedar', 'Sandalwood', 'Vetiver', 'Patchouli', 'Oakmoss'],
    fresh:  ['Bergamot', 'Sea Salt', 'Mint', 'Citrus', 'Marine Accord', 'White Tea'],
    sweet:  ['Vanilla', 'Caramel', 'Honey', 'Praline', 'Amber', 'Tonka Bean'],
    smoky:  ['Smoke', 'Leather', 'Tobacco', 'Incense', 'Birch Tar', 'Labdanum'],
    floral: ['Rose', 'Jasmine', 'Peony', 'Orchid', 'Lily', 'Iris'],
    spicy:  ['Cinnamon', 'Black Pepper', 'Cardamom', 'Ginger', 'Saffron', 'Nutmeg'],
    citrus: ['Lemon', 'Grapefruit', 'Orange Blossom', 'Neroli', 'Yuzu', 'Lime'],
    aquatic:['Driftwood', 'Ambrette', 'Seaweed', 'Lotus', 'Water Lily', 'Aqua'],
    gourmand:['Chocolate', 'Coffee', 'Praline', 'Cotton Candy', 'Caramel', 'Maple'],
    powdery:['Iris', 'Heliotrope', 'Violet', 'Musk', 'Aldehyde', 'Rice Powder']
  };

  function runAIAnalysis() {
    const steps = document.querySelectorAll('.ai-step');
    const foundTagsContainer = document.getElementById('foundTags');
    const notesSection = document.getElementById('aiFoundNotes');
    const bar = document.getElementById('loadingBar');
    const pct = document.getElementById('loadingPercent');

    let stepIdx = 0;
    let progress = 0;
    bar.style.width = '0%';
    pct.textContent = '0%';

    // Figure out which notes to show based on answers
    const frag = (answers[3] || 'fresh').toLowerCase();
    const noteFamily = (answers[8] || '').toLowerCase();
    let selectedNotes = [];

    if (notePool[frag]) selectedNotes.push(...notePool[frag].slice(0, 3));
    if (notePool[noteFamily]) {
      notePool[noteFamily].forEach(n => {
        if (!selectedNotes.includes(n) && selectedNotes.length < 6) selectedNotes.push(n);
      });
    }
    // Always add a couple extras
    const allNotes = Object.values(notePool).flat();
    while (selectedNotes.length < 5) {
      const pick = allNotes[Math.floor(Math.random() * allNotes.length)];
      if (!selectedNotes.includes(pick)) selectedNotes.push(pick);
    }

    const totalSteps = steps.length;
    const msPerStep = 350;
    let notesRevealed = 0;

    function revealNextStep() {
      if (stepIdx >= totalSteps) {
        // Done — show result
        setTimeout(() => showModalResult(), 600);
        return;
      }

      // Mark current active
      steps.forEach((s, i) => {
        if (i < stepIdx) {
          s.classList.remove('active');
          s.classList.add('done');
        } else if (i === stepIdx) {
          s.classList.add('active');
        }
      });

      // Update progress
      progress = Math.round(((stepIdx + 1) / totalSteps) * 100);
      bar.style.width = progress + '%';
      pct.textContent = progress + '%';

      // Reveal note tags at certain milestones
      const noteMilestones = [3, 5, 7, 9, 10];
      if (noteMilestones.includes(stepIdx) && notesRevealed < selectedNotes.length) {
        notesSection.classList.add('visible');
        const tag = document.createElement('span');
        tag.className = 'found-tag';
        tag.textContent = selectedNotes[notesRevealed];
        tag.style.animationDelay = '0.1s';
        foundTagsContainer.appendChild(tag);
        notesRevealed++;
      }

      stepIdx++;
      setTimeout(revealNextStep, msPerStep);
    }

    revealNextStep();
  }

  // Perfume database
  const perfumes = {
    Male: {
      woody: {
        Bold: { name: 'Oud Sovereign', notes: 'Oud, Leather, Amber', reason: 'A commanding woody blend for the bold gentleman who dominates every room.', price: '$285' },
        Calm: { name: 'Cedar Whisper', notes: 'Cedar, Musk, Vetiver', reason: 'A serene woody scent that embodies quiet confidence and inner peace.', price: '$220' },
        Romantic: { name: 'Velvet Noir', notes: 'Sandalwood, Rose, Tonka', reason: 'A deeply romantic woody fragrance for intimate evenings.', price: '$310' },
        Energetic: { name: 'Timber Force', notes: 'Pine, Citrus, Black Pepper', reason: 'High-energy woody freshness for the unstoppable man.', price: '$195' },
        Elegant: { name: 'Royal Oak', notes: 'Oakmoss, Bergamot, Ambergris', reason: 'Timeless woody elegance for the refined connoisseur.', price: '$350' }
      },
      fresh: {
        Bold: { name: 'Arctic Surge', notes: 'Mint, Sea Salt, Musk', reason: 'A bold fresh blast that cuts through the ordinary.', price: '$180' },
        Calm: { name: 'Ocean Mist', notes: 'Marine Accord, Lily, Cedar', reason: 'Calming oceanic freshness for a peaceful state of mind.', price: '$190' },
        Romantic: { name: 'Coastal Dawn', notes: 'Bergamot, Jasmine, Driftwood', reason: 'Romantic seaside freshness for love-struck moments.', price: '$240' },
        Energetic: { name: 'Citrus Blitz', notes: 'Lemon, Ginger, Grapefruit', reason: 'Explosive citrus energy for the active man.', price: '$165' },
        Elegant: { name: 'Silver Breeze', notes: 'Iris, White Tea, Musk', reason: 'Understated elegance wrapped in fresh sophistication.', price: '$270' }
      },
      sweet: {
        Bold: { name: 'Honey Monarch', notes: 'Honey, Cinnamon, Tobacco', reason: 'Unapologetically bold sweetness with a regal twist.', price: '$260' },
        Calm: { name: 'Vanilla Dusk', notes: 'Vanilla, Sandalwood, Cocoa', reason: 'Sweet serenity in a bottle — warm and comforting.', price: '$210' },
        Romantic: { name: 'Caramel Kiss', notes: 'Caramel, Praline, Rose', reason: 'Irresistibly sweet and romantic, like a love letter.', price: '$245' },
        Energetic: { name: 'Sugar Rush', notes: 'Berries, Musk, Amber', reason: 'Sweet adrenaline for the life of the party.', price: '$175' },
        Elegant: { name: 'Ivory Luxe', notes: 'White Musk, Orchid, Vanilla', reason: 'Elegant sweetness that whispers luxury.', price: '$295' }
      },
      smoky: {
        Bold: { name: 'Inferno King', notes: 'Smoke, Leather, Oud', reason: 'Fiery smoke and leather for the unstoppable king.', price: '$320' },
        Calm: { name: 'Fireside', notes: 'Tobacco, Amber, Smoke', reason: 'Gentle campfire smoke for contemplative evenings.', price: '$230' },
        Romantic: { name: 'Ember Glow', notes: 'Smoke, Rose, Musk', reason: 'Smoldering romance — the scent of passion.', price: '$275' },
        Energetic: { name: 'Blaze Runner', notes: 'Smoke, Citrus, Pepper', reason: 'Smoke-fueled energy that never quits.', price: '$200' },
        Elegant: { name: 'Ash Reserve', notes: 'Smoky Oak, Iris, Vetiver', reason: 'Refined smokiness with an elegant finish.', price: '$340' }
      },
      floral: {
        Bold: { name: 'Floral Titan', notes: 'Lavender, Patchouli, Musk', reason: 'Bold florals meet masculine strength.', price: '$225' },
        Calm: { name: 'Garden Hush', notes: 'Jasmine, Lily, Cedar', reason: 'Peaceful garden florals for a tranquil spirit.', price: '$195' },
        Romantic: { name: 'Petal Romance', notes: 'Rose, Peony, Sandalwood', reason: 'Classic romantic florals reimagined for him.', price: '$265' },
        Energetic: { name: 'Bloom Burst', notes: 'Geranium, Mint, Vetiver', reason: 'Energizing floral freshness for the vibrant soul.', price: '$185' },
        Elegant: { name: 'White Orchid', notes: 'Orchid, Iris, Musk', reason: 'Luxurious floral elegance beyond compare.', price: '$305' }
      }
    },
    Female: {
      woody: {
        Bold: { name: 'Empress Wood', notes: 'Oud, Saffron, Rose', reason: 'A powerful woody-floral for the woman who leads.', price: '$295' },
        Calm: { name: 'Willow Dream', notes: 'Sandalwood, Peony, Musk', reason: 'Soft woody tranquility for the peaceful soul.', price: '$215' },
        Romantic: { name: 'Rosewood Desire', notes: 'Rose, Oud, Vanilla', reason: 'Romantic woody florals that captivate the heart.', price: '$280' },
        Energetic: { name: 'Wild Birch', notes: 'Birch, Citrus, Musk', reason: 'Energetic woody freshness for the adventurous woman.', price: '$190' },
        Elegant: { name: 'Chateau Noir', notes: 'Cedar, Iris, Amber', reason: 'Sophisticated woody elegance for the distinguished.', price: '$330' }
      },
      fresh: {
        Bold: { name: 'Glacier Rose', notes: 'Rose, Ice Accord, Musk', reason: 'Bold freshness with an icy floral edge.', price: '$210' },
        Calm: { name: 'Morning Dew', notes: 'Lily, Cucumber, White Musk', reason: 'Calm and refreshing like an early morning garden.', price: '$185' },
        Romantic: { name: 'Spring Kiss', notes: 'Cherry Blossom, Peach, Musk', reason: 'Romantic spring freshness that enchants.', price: '$230' },
        Energetic: { name: 'Zest Queen', notes: 'Lemon, Jasmine, Cedar', reason: 'Energetic citrus freshness for the vibrant queen.', price: '$170' },
        Elegant: { name: 'Pearl Mist', notes: 'Iris, White Tea, Musk', reason: 'Refined freshness wrapped in timeless elegance.', price: '$265' }
      },
      sweet: {
        Bold: { name: 'Berry Mistress', notes: 'Berries, Vanilla, Musk', reason: 'Bold sweetness that commands attention.', price: '$235' },
        Calm: { name: 'Honey Bloom', notes: 'Honey, Lavender, Musk', reason: 'Sweet calm in every drop — pure bliss.', price: '$195' },
        Romantic: { name: 'Love Potion', notes: 'Strawberry, Rose, Praline', reason: 'Irresistibly sweet romance bottled.', price: '$255' },
        Energetic: { name: 'Candy Fizz', notes: 'Cotton Candy, Citrus, Musk', reason: 'Sweet effervescence for the fun-loving spirit.', price: '$160' },
        Elegant: { name: 'Golden Nectar', notes: 'Amber, Vanilla, Orchid', reason: 'Luxurious sweetness with golden elegance.', price: '$310' }
      },
      smoky: {
        Bold: { name: 'Femme Fatale', notes: 'Smoke, Leather, Rose', reason: 'Dangerously bold and smoky — unforgettable.', price: '$305' },
        Calm: { name: 'Twilight Hearth', notes: 'Smoke, Amber, Vanilla', reason: 'Gentle evening smoke for quiet elegance.', price: '$225' },
        Romantic: { name: 'Seductive Ember', notes: 'Smoke, Orchid, Musk', reason: 'Smoky romance that ignites passion.', price: '$270' },
        Energetic: { name: 'Spice Blaze', notes: 'Smoke, Cinnamon, Citrus', reason: 'Smoky spice for the bold and energetic.', price: '$205' },
        Elegant: { name: 'Silk Smoke', notes: 'Smoke, Iris, Sandalwood', reason: 'Ethereal smokiness wrapped in silk.', price: '$345' }
      },
      floral: {
        Bold: { name: 'Royal Bouquet', notes: 'Tuberose, Oud, Amber', reason: 'Bold florals with regal depth.', price: '$285' },
        Calm: { name: 'Lily Peace', notes: 'Lily, Chamomile, Musk', reason: 'Serene florals for the peaceful heart.', price: '$190' },
        Romantic: { name: 'Rose Elixir', notes: 'Damask Rose, Jasmine, Vanilla', reason: 'The ultimate romantic floral — pure love.', price: '$275' },
        Energetic: { name: 'Bloom Power', notes: 'Peony, Citrus, Musk', reason: 'Energizing floral burst for the dynamic woman.', price: '$180' },
        Elegant: { name: 'Jardin Noir', notes: 'Gardenia, Iris, Sandalwood', reason: 'Sophisticated garden florals in full elegance.', price: '$320' }
      }
    },
    Other: {
      woody: {
        Bold: { name: 'EQUINOX Oud', notes: 'Oud, Leather, Amber', reason: 'A gender-neutral woody powerhouse for the fearless.', price: '$290' },
        Calm: { name: 'EQUINOX Cedar', notes: 'Cedar, Musk, Vetiver', reason: 'Balanced woody calm for all spirits.', price: '$210' },
        Romantic: { name: 'EQUINOX Rose', notes: 'Rose, Oud, Tonka', reason: 'Romantic woody florals beyond gender boundaries.', price: '$270' },
        Energetic: { name: 'EQUINOX Wild', notes: 'Pine, Citrus, Pepper', reason: 'Unleashed woody energy for the free soul.', price: '$185' },
        Elegant: { name: 'EQUINOX Noir', notes: 'Oakmoss, Iris, Ambergris', reason: 'Timeless woody elegance for the refined.', price: '$340' }
      },
      fresh: {
        Bold: { name: 'EQUINOX Storm', notes: 'Sea Salt, Musk, Cedar', reason: 'Bold fresh storms that shake the senses.', price: '$200' },
        Calm: { name: 'EQUINOX Breeze', notes: 'Lily, Marine Accord, Musk', reason: 'Calming breeze for every moment.', price: '$180' },
        Romantic: { name: 'EQUINOX Dawn', notes: 'Bergamot, Jasmine, Driftwood', reason: 'Romantic dawn freshness for all lovers.', price: '$235' },
        Energetic: { name: 'EQUINOX Volt', notes: 'Ginger, Lemon, Grapefruit', reason: 'Electric freshness for boundless energy.', price: '$165' },
        Elegant: { name: 'EQUINOX Silk', notes: 'Iris, White Tea, Musk', reason: 'Silky smooth freshness with refined grace.', price: '$260' }
      },
      sweet: {
        Bold: { name: 'EQUINOX Honey', notes: 'Honey, Cinnamon, Tobacco', reason: 'Bold sweet warmth that defies expectations.', price: '$250' },
        Calm: { name: 'EQUINOX Vanilla', notes: 'Vanilla, Sandalwood, Cocoa', reason: 'Sweet serenity in its purest form.', price: '$200' },
        Romantic: { name: 'EQUINOX Praline', notes: 'Praline, Rose, Musk', reason: 'Sweet romance without limits.', price: '$240' },
        Energetic: { name: 'EQUINOX Berry', notes: 'Berries, Musk, Amber', reason: 'Sweet energy for the limitless spirit.', price: '$170' },
        Elegant: { name: 'EQUINOX Gold', notes: 'Amber, Vanilla, Orchid', reason: 'Golden sweetness with unmatched elegance.', price: '$300' }
      },
      smoky: {
        Bold: { name: 'EQUINOX Blaze', notes: 'Smoke, Leather, Oud', reason: 'Unapologetic smoky power for the bold.', price: '$310' },
        Calm: { name: 'EQUINOX Ember', notes: 'Smoke, Amber, Vanilla', reason: 'Gentle embers for peaceful moments.', price: '$220' },
        Romantic: { name: 'EQUINOX Flame', notes: 'Smoke, Rose, Musk', reason: 'Smoky flames of passion for all.', price: '$265' },
        Energetic: { name: 'EQUINOX Spark', notes: 'Smoke, Citrus, Pepper', reason: 'Sparking energy through smoky intensity.', price: '$195' },
        Elegant: { name: 'EQUINOX Mist', notes: 'Smoke, Iris, Sandalwood', reason: 'Elegant smoke that lingers with grace.', price: '$335' }
      },
      floral: {
        Bold: { name: 'EQUINOX Bloom', notes: 'Tuberose, Oud, Musk', reason: 'Bold florals that break every rule.', price: '$275' },
        Calm: { name: 'EQUINOX Petal', notes: 'Lily, Chamomile, Musk', reason: 'Gentle petals for a peaceful mind.', price: '$185' },
        Romantic: { name: 'EQUINOX Rose', notes: 'Damask Rose, Jasmine, Vanilla', reason: 'Romantic florals that speak to every heart.', price: '$260' },
        Energetic: { name: 'EQUINOX Burst', notes: 'Peony, Citrus, Musk', reason: 'Energetic floral explosion for the free.', price: '$175' },
        Elegant: { name: 'EQUINOX Iris', notes: 'Iris, Gardenia, Sandalwood', reason: 'Iris elegance that transcends boundaries.', price: '$315' }
      }
    }
  };

  // Question labels for the selections summary
  const questionLabels = {
    1: 'Gender',
    2: 'Lifestyle',
    3: 'Fragrance Type',
    4: 'Personality',
    5: 'Season',
    6: 'Time of Day',
    7: 'Note Family',
    8: 'Sillage',
    9: 'Occasion',
    10: 'Priority'
  };

  function showModalResult() {
    modalLoading.classList.remove('active');

    const gender = answers[1] || 'Other';
    const fragranceType = (answers[3] || 'fresh').toLowerCase();
    const personality = answers[4] || 'Calm';

    const genderKey = gender === 'Other' ? 'Other' : gender;
    const rec = perfumes[genderKey]?.[fragranceType]?.[personality]
      || perfumes.Other.fresh.Calm;

    document.getElementById('resultName').textContent = rec.name;
    document.getElementById('resultNotes').textContent = 'Notes: ' + rec.notes;
    document.getElementById('resultReason').textContent = rec.reason;
    document.getElementById('resultPrice').textContent = rec.price;

    // Build user selections summary
    const selectionsDiv = document.getElementById('resultSelections');
    let html = '<h4>Your Selections</h4>';
    for (let i = 1; i <= totalQuestions; i++) {
      if (answers[i]) {
        html += `<div class="sel-row">
          <span class="sel-label">${questionLabels[i]}</span>
          <span class="sel-value">${answers[i]}</span>
        </div>`;
      }
    }
    selectionsDiv.innerHTML = html;

    modalResult.classList.add('active');
  }

  // Reanalyze
  reanalyzeBtn.addEventListener('click', () => {
    modalResult.classList.remove('active');
    modalLoading.classList.remove('active');

    // Reset loading UI
    document.getElementById('loadingBar').style.width = '0%';
    document.getElementById('loadingPercent').textContent = '0%';
    document.getElementById('foundTags').innerHTML = '';
    document.getElementById('aiFoundNotes').classList.remove('visible');
    document.querySelectorAll('.ai-step').forEach(s => {
      s.classList.remove('active', 'done');
    });

    Object.keys(answers).forEach(k => delete answers[k]);

    mqBtns.forEach(b => b.classList.remove('selected'));
    mqBlocks.forEach(b => b.classList.remove('active'));
    mqBlocks[0].classList.add('active');
    updateProgressBar(mqBlocks[0]);
    mqAnalyzeWrapper.classList.remove('active');
    modalQuestions.style.display = 'block';
  });

  // ─── FLOATING PARTICLES ───────────────
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.3 + 0.05;
      this.gold = Math.random() > 0.5;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.gold
        ? `rgba(201, 168, 76, ${this.opacity})`
        : `rgba(240, 236, 228, ${this.opacity * 0.5})`;
      ctx.fill();
    }
  }

  function initParticles() {
    const count = window.innerWidth <= 768 ? 40 : 80;
    particles = [];
    for (let i = 0; i < count; i++) particles.push(new Particle());
  }
  initParticles();

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

});
