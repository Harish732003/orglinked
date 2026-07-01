/**
 * Main Application JavaScript
 * Includes: Globe widget, carousel, FAQ accordion, job filtering, and more
 */

(function() {
  'use strict';

  // ============================================
  // INTERACTIVE WORLD GLOBE WIDGET
  // ============================================
  
  function initGlobe() {
    const canvas = document.getElementById('interactive-globe-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    function resizeCanvas() {
      const container = canvas.parentElement;
      const size = Math.min(container.clientWidth, 400);
      canvas.width = size;
      canvas.height = size;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let rotation = 0;
    let targetRotation = 0;
    let isDragging = false;
    let lastMouseX = 0;
    let velocity = 0;

    // Region coordinates for triggers
    const regionRotations = {
      'emea': 0,
      'apac': Math.PI / 3,
      'srilanka': Math.PI / 2,
      'americas': -Math.PI / 2
    };

    function drawGlobe() {
      const width = canvas.width;
      const height = canvas.height;
      const radius = width / 3;
      const cx = width / 2;
      const cy = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Draw outer glow
      const gradient = ctx.createRadialGradient(cx, cy, radius * 0.8, cx, cy, radius * 1.2);
      gradient.addColorStop(0, 'rgba(11, 87, 208, 0.1)');
      gradient.addColorStop(1, 'rgba(11, 87, 208, 0)');
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Draw base sphere
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(11, 87, 208, 0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw latitude lines
      ctx.strokeStyle = 'rgba(11, 87, 208, 0.1)';
      ctx.lineWidth = 1;
      
      for (let i = -2; i <= 2; i++) {
        const y = cy + i * (radius / 3);
        const latRadius = Math.sqrt(radius * radius - (y - cy) * (y - cy));
        
        ctx.beginPath();
        ctx.ellipse(cx, y, latRadius * Math.cos(rotation), latRadius * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw longitude lines
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + rotation;
        const x = cx + Math.cos(angle) * radius * 0.3;
        
        ctx.beginPath();
        ctx.ellipse(x, cy, radius * 0.4, radius, angle, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }

      // Draw marker dots for regions
      const markers = [
        { angle: 0, label: 'EMEA' },
        { angle: Math.PI / 3, label: 'APAC' },
        { angle: Math.PI / 2, label: 'SL' }
      ];

      markers.forEach((marker, index) => {
        const markerAngle = marker.angle + rotation;
        const x = cx + Math.cos(markerAngle) * radius * 0.7;
        const y = cy + Math.sin(markerAngle) * radius * 0.3;
        
        // Only show markers on front side
        if (Math.cos(markerAngle) > 0) {
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#0b57d0';
          ctx.fill();
          
          // Add pulse effect
          ctx.beginPath();
          ctx.arc(x, y, 10 + Math.sin(Date.now() / 200 + index) * 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(11, 87, 208, 0.2)';
          ctx.fill();
        }
      });

      // Smooth rotation interpolation
      rotation += (targetRotation - rotation) * 0.05;
      rotation += velocity;
      velocity *= 0.98; // Friction

      requestAnimationFrame(drawGlobe);
    }

    drawGlobe();

    // Mouse/touch drag handling
    canvas.addEventListener('mousedown', startDrag);
    canvas.addEventListener('touchstart', startDrag, { passive: false });
    
    document.addEventListener('mousemove', drag);
    document.addEventListener('touchmove', drag, { passive: false });
    
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchend', endDrag);

    function startDrag(e) {
      isDragging = true;
      lastMouseX = e.clientX || e.touches[0].clientX;
      canvas.style.cursor = 'grabbing';
    }

    function drag(e) {
      if (!isDragging) return;
      e.preventDefault();
      
      const currentX = e.clientX || e.touches[0].clientX;
      const delta = currentX - lastMouseX;
      
      targetRotation += delta * 0.01;
      lastMouseX = currentX;
      velocity = delta * 0.01;
    }

    function endDrag() {
      isDragging = false;
      canvas.style.cursor = 'grab';
    }

    // DOM trigger buttons
    document.querySelectorAll('.globe-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const region = btn.dataset.region;
        if (regionRotations.hasOwnProperty(region)) {
          targetRotation = regionRotations[region];
          
          // Update active state
          document.querySelectorAll('.globe-trigger').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        }
      });
    });
  }

  // ============================================
  // HORIZONTAL DRAG-TO-SCROLL CAROUSEL
  // ============================================
  
  function initCarousel() {
    const tracks = document.querySelectorAll('.carousel-track');
    
    tracks.forEach(track => {
      let isDown = false;
      let startX;
      let scrollLeft;
      let preventClick = false;

      track.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - track.offsetLeft;
        scrollLeft = track.scrollLeft;
        track.classList.add('dragging');
        preventClick = false;
      });

      track.addEventListener('mouseleave', () => {
        isDown = false;
        track.classList.remove('dragging');
      });

      track.addEventListener('mouseup', () => {
        isDown = false;
        track.classList.remove('dragging');
      });

      track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - track.offsetLeft;
        const walk = (x - startX) * 2;
        
        if (Math.abs(walk) > 5) {
          preventClick = true;
        }
        
        track.scrollLeft = scrollLeft - walk;
      });

      // Prevent click events during drag
      track.querySelectorAll('a, button').forEach(el => {
        el.addEventListener('click', (e) => {
          if (preventClick) {
            e.preventDefault();
            preventClick = false;
          }
        });
      });
    });

    // Carousel navigation buttons
    document.querySelectorAll('.carousel-btn.prev').forEach(btn => {
      btn.addEventListener('click', () => {
        const track = btn.closest('.carousel-container').querySelector('.carousel-track');
        if (track) {
          track.scrollBy({ left: -400, behavior: 'smooth' });
        }
      });
    });

    document.querySelectorAll('.carousel-btn.next').forEach(btn => {
      btn.addEventListener('click', () => {
        const track = btn.closest('.carousel-container').querySelector('.carousel-track');
        if (track) {
          track.scrollBy({ left: 400, behavior: 'smooth' });
        }
      });
    });
  }

  // ============================================
  // FAQ ACCORDION WITH HOVER REVEALS
  // ============================================
  
  function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all other items
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
          }
        });
        
        // Toggle current item
        item.classList.toggle('active', !isActive);
      });
    });
  }

  // ============================================
  // JOBS FILTERING ENGINE
  // ============================================
  
  const jobsData = [
    { 
      id: 1,
      title: "Semiconductor DFT Engineer", 
      sector: "semiconductor", 
      location: "Bangalore",
      experience: "Senior",
      openings: 3,
      salary: "₹18-25 LPA"
    },
    { 
      id: 2,
      title: "Avionics System Architect", 
      sector: "aerospace", 
      location: "Bangalore",
      experience: "Lead",
      openings: 2,
      salary: "₹25-35 LPA"
    },
    { 
      id: 3,
      title: "Senior Structural Designer", 
      sector: "civil", 
      location: "Chennai",
      experience: "Senior",
      openings: 5,
      salary: "₹12-18 LPA"
    },
    { 
      id: 4,
      title: "Mechanical Assembly Lead", 
      sector: "engineering", 
      location: "Chennai",
      experience: "Mid",
      openings: 4,
      salary: "₹10-15 LPA"
    },
    { 
      id: 5,
      title: "Embedded Systems Engineer", 
      sector: "electronics", 
      location: "Hyderabad",
      experience: "Mid",
      openings: 6,
      salary: "₹8-14 LPA"
    },
    { 
      id: 6,
      title: "RF Design Engineer", 
      sector: "semiconductor", 
      location: "Pune",
      experience: "Senior",
      openings: 2,
      salary: "₹20-28 LPA"
    },
    { 
      id: 7,
      title: "Flight Control Software Developer", 
      sector: "aerospace", 
      location: "Bangalore",
      experience: "Mid",
      openings: 3,
      salary: "₹15-22 LPA"
    },
    { 
      id: 8,
      title: "Civil Infrastructure Manager", 
      sector: "civil", 
      location: "Mumbai",
      experience: "Lead",
      openings: 1,
      salary: "₹22-30 LPA"
    }
  ];

  function initJobsFilter() {
    const searchInput = document.getElementById('job-search');
    const sectorFilter = document.getElementById('sector-filter');
    const locationFilter = document.getElementById('location-filter');
    const experienceFilter = document.getElementById('experience-filter');
    const jobsGrid = document.getElementById('jobs-list-container');

    if (!jobsGrid) return;

    function renderJobs(jobs) {
      if (jobs.length === 0) {
        jobsGrid.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 60px;">
            <h3 style="margin-bottom: 12px;">No jobs found</h3>
            <p style="color: var(--text-muted);">Try adjusting your filters</p>
          </div>
        `;
        return;
      }

      jobsGrid.innerHTML = jobs.map(job => `
        <div class="job-card" data-job-id="${job.id}">
          <div class="job-card-header">
            <div>
              <h3 class="job-title">${job.title}</h3>
              <span class="job-sector">${job.sector}</span>
            </div>
          </div>
          <div class="job-meta">
            <span class="job-meta-item">📍 ${job.location}</span>
            <span class="job-meta-item">💼 ${job.experience}</span>
            <span class="job-meta-item job-salary">${job.salary}</span>
          </div>
          <div class="job-footer">
            <span class="job-openings">${job.openings} openings</span>
            <button class="btn btn-primary" onclick="openJobModal(${job.id})">View Details</button>
          </div>
        </div>
      `).join('');

      // Add click handlers to job cards
      jobsGrid.querySelectorAll('.job-card').forEach(card => {
        card.addEventListener('click', (e) => {
          if (!e.target.closest('button')) {
            const jobId = parseInt(card.dataset.jobId);
            openJobModal(jobId);
          }
        });
      });
    }

    function filterJobs() {
      const searchTerm = searchInput?.value.toLowerCase() || '';
      const selectedSector = sectorFilter?.value || '';
      const selectedLocation = locationFilter?.value || '';
      const selectedExperience = experienceFilter?.value || '';

      const filtered = jobsData.filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm) ||
                             job.sector.toLowerCase().includes(searchTerm);
        const matchesSector = !selectedSector || job.sector === selectedSector;
        const matchesLocation = !selectedLocation || job.location === selectedLocation;
        const matchesExperience = !selectedExperience || job.experience === selectedExperience;

        return matchesSearch && matchesSector && matchesLocation && matchesExperience;
      });

      renderJobs(filtered);
    }

    // Event listeners
    searchInput?.addEventListener('input', filterJobs);
    sectorFilter?.addEventListener('change', filterJobs);
    locationFilter?.addEventListener('change', filterJobs);
    experienceFilter?.addEventListener('change', filterJobs);

    // Initial render
    renderJobs(jobsData);
  }

  // ============================================
  // JOB MODAL
  // ============================================
  
  window.openJobModal = function(jobId) {
    const job = jobsData.find(j => j.id === jobId);
    if (!job) return;

    const modal = document.getElementById('job-modal');
    const overlay = document.getElementById('modal-overlay');
    
    if (!modal || !overlay) return;

    modal.innerHTML = `
      <div class="modal-header">
        <div>
          <h2 style="font-size: 1.5rem; margin-bottom: 8px;">${job.title}</h2>
          <span class="job-sector">${job.sector}</span>
        </div>
        <button class="modal-close" onclick="closeJobModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="modal-section">
          <h3 class="modal-section-title">Job Details</h3>
          <div class="modal-section-content">
            <p><strong>Location:</strong> ${job.location}</p>
            <p><strong>Experience Level:</strong> ${job.experience}</p>
            <p><strong>Salary Range:</strong> ${job.salary}</p>
            <p><strong>Open Positions:</strong> ${job.openings}</p>
          </div>
        </div>
        <div class="modal-section">
          <h3 class="modal-section-title">Description</h3>
          <div class="modal-section-content">
            <p>We are seeking a talented ${job.title} to join our growing team in ${job.location}. 
            The ideal candidate will have strong experience in ${job.sector} and a passion for innovation.</p>
            <br>
            <p><strong>Key Responsibilities:</strong></p>
            <ul style="list-style: disc; margin-left: 20px; margin-top: 8px;">
              <li>Design and develop cutting-edge solutions</li>
              <li>Collaborate with cross-functional teams</li>
              <li>Ensure quality and compliance standards</li>
              <li>Mentor junior team members</li>
            </ul>
          </div>
        </div>
        <div class="modal-section">
          <h3 class="modal-section-title">Requirements</h3>
          <div class="modal-section-content">
            <ul style="list-style: disc; margin-left: 20px;">
              <li>Bachelor's or Master's degree in relevant field</li>
              <li>5+ years of experience in ${job.sector}</li>
              <li>Strong problem-solving skills</li>
              <li>Excellent communication abilities</li>
            </ul>
          </div>
        </div>
        <button class="btn btn-primary" style="width: 100%; padding: 16px;" onclick="alert('Application feature coming soon!')">Apply Now</button>
      </div>
    `;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeJobModal = function() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  // Close modal on overlay click
  document.addEventListener('click', (e) => {
    const overlay = document.getElementById('modal-overlay');
    if (e.target === overlay) {
      closeJobModal();
    }
  });

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeJobModal();
    }
  });

  // ============================================
  // DRAG-AND-DROP RESUME UPLOADER
  // ============================================
  
  function initResumeUpload() {
    const dropZone = document.getElementById('resume-drop-zone');
    const fileInput = document.getElementById('resume-file');
    const uploadStatus = document.getElementById('upload-status');
    const form = document.getElementById('upload-form');

    if (!dropZone) return;

    // Drag events
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    });

    // Click to upload
    dropZone.addEventListener('click', () => {
      fileInput?.click();
    });

    fileInput?.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
      }
    });

    function handleFile(file) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/msword', 
                         'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      
      if (!validTypes.includes(file.type)) {
        showUploadStatus('Please upload a PDF or DOC/DOCX file', 'error');
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        showUploadStatus('File size must be less than 5MB', 'error');
        return;
      }

      // Simulate upload
      showUploadStatus('Uploading...', 'uploading');
      
      setTimeout(() => {
        showUploadStatus('✓ Resume uploaded successfully!', 'success');
        if (form) {
          form.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      }, 2000);
    }

    function showUploadStatus(message, type) {
      if (!uploadStatus) return;
      
      uploadStatus.textContent = message;
      uploadStatus.className = 'upload-status ' + type;
    }

    // Form submission
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      // Handle form submission logic here
      console.log('Form submitted');
    });
  }

  // ============================================
  // MOBILE NAVIGATION
  // ============================================
  
  function initMobileNav() {
    const hamburger = document.querySelector('.hamburger');
    const mobileNav = document.querySelector('.mobile-nav-overlay');

    if (!hamburger || !mobileNav) return;

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileNav.classList.toggle('active');
      document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile nav on link click
    mobileNav.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileNav.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
        hamburger.classList.remove('active');
        mobileNav.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // ============================================
  // HEADER SCROLL EFFECT
  // ============================================
  
  function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // ============================================
  // GSAP SCROLL ANIMATIONS
  // ============================================
  
  function initScrollAnimations() {
    // Check if GSAP is loaded
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      // Fallback to CSS animations
      document.querySelectorAll('.fade-in-slide').forEach(el => {
        el.classList.add('visible');
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Animate elements on scroll
    gsap.utils.toArray('.fade-in-slide').forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => el.classList.add('visible'),
        once: true
      });
    });

    // Animate stats counters
    gsap.utils.toArray('.hero-stat-value').forEach(el => {
      const finalValue = el.textContent;
      const numericValue = parseInt(finalValue.replace(/[^0-9]/g, ''));
      
      if (numericValue) {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.from(el, {
              textContent: 0,
              duration: 2,
              snap: { textContent: 1 },
              ease: 'power2.out'
            });
          }
        });
      }
    });
  }

  // ============================================
  // TAG FILTERS (Career Guidance)
  // ============================================
  
  function initTagFilters() {
    const filters = document.querySelectorAll('.tag-filter');
    
    filters.forEach(filter => {
      filter.addEventListener('click', () => {
        filters.forEach(f => f.classList.remove('active'));
        filter.classList.add('active');
        
        // Filter logic would go here
        console.log('Filter selected:', filter.textContent);
      });
    });
  }

  // ============================================
  // CONTACT FORM PRESET SELECTION
  // ============================================
  
  function initContactForm() {
    const presetButtons = document.querySelectorAll('.contact-preset');
    const subjectSelect = document.getElementById('contact-subject');
    
    presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const subject = btn.dataset.subject;
        if (subjectSelect && subject) {
          subjectSelect.value = subject;
        }
      });
    });
  }

  // ============================================
  // INITIALIZE ALL MODULES
  // ============================================
  
  function init() {
    initGlobe();
    initCarousel();
    initFAQ();
    initJobsFilter();
    initResumeUpload();
    initMobileNav();
    initHeaderScroll();
    initScrollAnimations();
    initTagFilters();
    initContactForm();
  }

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
