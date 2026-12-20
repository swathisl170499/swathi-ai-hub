(() => {
  const WEBHOOK_URL = ""; // Paste your endpoint (Zapier/Make/Pipedream/etc.) to receive notifications.

  const projects = [
    {
      id: "ontology_studio",
      name: "Enterprise Ontology AI Studio",
      whatBuilt:
        "I built an ontology workspace for source field mapping, validation, relationship exploration, business rules and anomaly scoring.",
      impact: "It makes data lineage and findings visible for human review, with model evaluation demonstrated on synthetic data.",
      tags: ["ontology", "knowledge graph", "anomaly", "machine learning", "ml", "mapping", "lineage", "fastapi", "postgresql"],
      href: "projects.html",
    },
    {
      id: "invoice_bridge",
      name: "Invoice Bridge",
      whatBuilt:
        "I built a local-first e-invoicing workspace that maps source records into a canonical invoice model, validates batches, preserves invalid records for review, and exports JSON, PDF, and basic UBL XML.",
      impact: "It provides a reusable and transparent workflow for financial document mapping, validation, and export while keeping invoice values local.",
      tags: ["invoice", "e-invoicing", "fintech", "finance", "etl", "sqlite", "mapping", "pdf", "ubl", "xml", "python"],
      href: "projects.html",
    },
    {
      id: "text2sql",
      name: "Text2SQL Intelligence System",
      whatBuilt:
        "I built a multi-agent Text2SQL system with schema retrieval, SQL generation, validation, and safe execution guards.",
      impact: "It improved SQL accuracy by 35% and reduced manual SQL work by 80%.",
      tags: ["sql", "text2sql", "database", "enterprise", "rag", "langchain", "dspy"],
      href: "projects.html",
    },
    {
      id: "clinical_rag",
      name: "Clinical RAG Copilot",
      whatBuilt:
        "I built a clinical trial copilot that retrieves, summarizes, and cites relevant evidence using agentic RAG.",
      impact: "It reduced clinical research turnaround by 60% and improved traceability.",
      tags: ["clinical", "healthcare", "medical", "rag", "copilot", "faiss", "vertex"],
      href: "projects.html",
    },
    {
      id: "gan_synthetic",
      name: "GAN-Based Customer Data Generation",
      whatBuilt:
        "I developed a GAN pipeline to generate realistic synthetic customer datasets for privacy-safe model training.",
      impact: "It enabled safer experimentation when real data access was limited.",
      tags: ["gan", "synthetic", "privacy", "tensorflow", "data"],
      href: "projects.html",
    },
    {
      id: "turtlebot",
      name: "Autonomous-Driving TurtleBot",
      whatBuilt:
        "I built an autonomous TurtleBot using SLAM, computer vision, and reinforcement learning for navigation.",
      impact: "It demonstrated robust obstacle avoidance and path planning.",
      tags: ["robotics", "slam", "opencv", "autonomous", "turtlebot", "ros"],
      href: "projects.html",
    },
    {
      id: "health_monitor",
      name: "Health Monitoring Alert System",
      whatBuilt:
        "I built a wearable-health anomaly detection pipeline with predictive alerts and monitoring dashboards.",
      impact: "It improved early detection capability for physiological anomalies.",
      tags: ["health", "wearable", "anomaly", "monitoring", "predictive"],
      href: "projects.html",
    },
    {
      id: "unspsc",
      name: "AI-Powered UNSPSC Category Generator",
      whatBuilt:
        "I built an LLM classification engine that maps supplier items to UNSPSC hierarchy using semantic + rules.",
      impact: "It reduced manual catalog classification effort and improved taxonomy quality.",
      tags: ["classification", "taxonomy", "unspsc", "llm", "catalog"],
      href: "projects.html",
    },
    {
      id: "segmentation",
      name: "Semantic Segmentation for Autonomous Driving",
      whatBuilt:
        "I implemented a U-Net segmentation model for lane, vehicle, and pedestrian detection in driving scenes.",
      impact: "It improved multi-class scene understanding for autonomy-focused workflows.",
      tags: ["segmentation", "computer vision", "unet", "autonomous", "driving"],
      href: "projects.html",
    },
  ];

  const resumeVoiceSummary =
    "Hi, I am Lakshmi Swathi Sreedhar. I am a Senior Principal Engineer in data science, AI, and GenAI. I build production-grade LLM, retrieval-augmented generation, multi-agent, and intelligent data platform solutions across financial services and insurance. I currently lead data science and AI initiatives at Marsh, and my experience includes enterprise Text-to-SQL, RAG platforms, document workflows, data quality, and scalable backend systems.";

  const FEMALE_VOICE_HINTS = [
    "female",
    "woman",
    "zira",
    "samantha",
    "karen",
    "moira",
    "ava",
    "aria",
    "jenny",
    "google us english",
    "serena",
  ];

  let voiceEnabled = false;
  let activeVoice = null;

  const sendEvent = (eventName, metadata = {}) => {
    const payload = {
      eventName,
      metadata,
      page: window.location.pathname,
      title: document.title,
      timestamp: new Date().toISOString(),
      referrer: document.referrer || "direct",
      userAgent: navigator.userAgent,
      language: navigator.language,
    };

    if (!WEBHOOK_URL) {
      console.info("[analytics disabled]", payload);
      return;
    }

    const body = JSON.stringify(payload);

    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon(WEBHOOK_URL, blob);
      return;
    }

    fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch((error) => {
      console.error("event delivery failed", error);
    });
  };

  const trackClicks = () => {
    document.querySelectorAll("[data-track]").forEach((element) => {
      element.addEventListener("click", () => {
        const name = element.getAttribute("data-track") || "unknown_click";
        sendEvent(name, {
          text: element.textContent?.trim() || "",
          href: element.getAttribute("href") || "",
        });
      });
    });
  };

  const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");

  const getBestProjectMatches = (query) => {
    const cleanedQuery = normalize(query);

    const scored = projects
      .map((project) => {
        const haystack = `${project.name} ${project.tags.join(" ")} ${project.whatBuilt} ${project.impact}`.toLowerCase();
        let score = 0;

        project.tags.forEach((tag) => {
          if (cleanedQuery.includes(tag)) {
            score += 4;
          }
        });

        cleanedQuery.split(/\s+/).forEach((token) => {
          if (token.length > 2 && haystack.includes(token)) {
            score += 1;
          }
        });

        return { project, score };
      })
      .sort((a, b) => b.score - a.score);

    const topScore = scored[0]?.score || 0;

    if (topScore <= 0) {
      return projects.slice(0, 2);
    }

    return scored
      .filter((item) => item.score >= Math.max(2, topScore - 2))
      .slice(0, 3)
      .map((item) => item.project);
  };

  const buildProjectResponse = (query) => {
    const matches = getBestProjectMatches(query);
    const details = matches
      .map((project, index) => `${index + 1}. ${project.name}: ${project.whatBuilt} ${project.impact}`)
      .join(" ");

    return {
      answer: `Based on your query, these are the best matching projects: ${details} You can ask me to go deeper into any one project.`,
      intent: "project_query_explained",
      metadata: {
        query,
        matchedProjectIds: matches.map((project) => project.id),
      },
    };
  };

  const chatForm = document.getElementById("agentic-form");
  const chatInput = document.getElementById("agentic-input");
  const chatLog = document.getElementById("agentic-log");
  const voiceBtn = document.getElementById("voice-resume-btn");
  const stopVoiceBtn = document.getElementById("voice-stop-btn");
  const voiceStatus = document.getElementById("voice-status");

  const appendMessage = (speaker, text) => {
    if (!chatLog) return;
    const item = document.createElement("p");
    item.className = `message ${speaker}`;
    item.textContent = text;
    chatLog.appendChild(item);
    chatLog.scrollTop = chatLog.scrollHeight;
  };

  const setVoiceStatus = (message) => {
    if (voiceStatus) {
      voiceStatus.textContent = message;
    }
  };

  const chooseFemalePreferredVoice = () => {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();

    if (!voices.length) return null;

    const femaleNamed = voices.find((voice) => {
      const name = `${voice.name} ${voice.lang}`.toLowerCase();
      return FEMALE_VOICE_HINTS.some((hint) => name.includes(hint));
    });

    if (femaleNamed) return femaleNamed;

    const englishVoice = voices.find((voice) => /en(-|_)?(us|gb|in)?/i.test(voice.lang));
    return englishVoice || voices[0] || null;
  };

  const speakResumeSummary = () => {
    if (!("speechSynthesis" in window)) {
      setVoiceStatus("Voice is not supported in this browser.");
      appendMessage("assistant", "Assistant: Voice is not supported here, but I can still explain everything in text.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(resumeVoiceSummary);
    utterance.rate = 0.96;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    if (activeVoice) {
      utterance.voice = activeVoice;
    }

    utterance.onstart = () => {
      setVoiceStatus(`Speaking resume summary${activeVoice ? ` (${activeVoice.name})` : ""}...`);
      sendEvent("voice_resume_started", { voice: activeVoice?.name || "default" });
    };

    utterance.onend = () => {
      setVoiceStatus("Voice summary complete.");
      sendEvent("voice_resume_completed", { voice: activeVoice?.name || "default" });
    };

    utterance.onerror = () => {
      setVoiceStatus("Voice playback failed. Please try again.");
      sendEvent("voice_resume_failed", { voice: activeVoice?.name || "default" });
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopResumeVoice = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setVoiceStatus("Voice playback stopped.");
    sendEvent("voice_resume_stopped", { voice: activeVoice?.name || "default" });
  };

  const initVoice = () => {
    if (!("speechSynthesis" in window)) {
      setVoiceStatus("Voice not available in this browser.");
      return;
    }

    activeVoice = chooseFemalePreferredVoice();

    window.speechSynthesis.onvoiceschanged = () => {
      activeVoice = chooseFemalePreferredVoice();
      if (activeVoice) {
        setVoiceStatus(`Female-preferred voice ready: ${activeVoice.name}`);
      }
    };

    voiceEnabled = true;
    if (activeVoice) {
      setVoiceStatus(`Female-preferred voice ready: ${activeVoice.name}`);
    } else {
      setVoiceStatus("Voice ready (browser default). Female voice not found on this device.");
    }
  };

  const initGalaxy = () => {
    const dust = document.getElementById("starfield-dust");
    if (dust) {
      dust.replaceChildren();
      const starCount = window.innerWidth < 600 ? 110 : 260;
      const palette = [
        "#ffffff",
        "#67e8f9",
        "#a78bfa",
        "#f472b6",
        "#fde047",
        "#818cf8",
      ];

      for (let index = 0; index < starCount; index += 1) {
        const star = document.createElement("span");
        star.className = "cosmos-star";
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.setProperty("--star-size", `${Math.random() * 3.2 + 1}px`);
        star.style.setProperty("--star-opacity", `${Math.random() * 0.72 + 0.28}`);
        star.style.setProperty("--star-speed", `${Math.random() * 2.8 + 1.8}s`);
        star.style.setProperty("--star-delay", `${Math.random() * -6}s`);
        star.style.setProperty("--star-color", palette[Math.floor(Math.random() * palette.length)]);
        dust.appendChild(star);
      }
    }

    const canvas = document.getElementById("starfield");
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = [];
    const bursts = [];
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      stars.length = 0;
      const count = Math.min(190, Math.floor((width * height) / 8500));
      for (let index = 0; index < count; index += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.25 + 0.2,
          alpha: Math.random() * 0.7 + 0.25,
          drift: Math.random() * 0.12 + 0.02,
          color: Math.random() > 0.82 ? "103,232,249" : "255,255,255",
        });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      stars.forEach((star) => {
        const parallaxX = (pointerX - width / 2) * star.drift * 0.025;
        const parallaxY = (pointerY - height / 2) * star.drift * 0.025;

        context.beginPath();
        context.arc(star.x + parallaxX, star.y + parallaxY, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${star.color},${star.alpha})`;
        context.fill();

        if (star.radius > 1.1) {
          context.shadowBlur = 8;
          context.shadowColor = `rgba(${star.color},0.8)`;
        } else {
          context.shadowBlur = 0;
        }
      });

      context.shadowBlur = 0;
      bursts.forEach((burst, burstIndex) => {
        burst.particles.forEach((particle) => {
          particle.x += particle.vx;
          particle.y += particle.vy;
          particle.life -= 0.018;
          context.beginPath();
          context.arc(particle.x, particle.y, 1.4, 0, Math.PI * 2);
          context.fillStyle = `rgba(103,232,249,${Math.max(particle.life, 0)})`;
          context.fill();
        });

        if (burst.particles.every((particle) => particle.life <= 0)) {
          bursts.splice(burstIndex, 1);
        }
      });

      if (!reducedMotion) {
        window.requestAnimationFrame(draw);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
    });

    window.addEventListener("pointerdown", (event) => {
      const particles = Array.from({ length: 14 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 14;
        const speed = 1.2 + Math.random() * 1.8;
        return {
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
        };
      });
      bursts.push({ particles });
    });

    resize();
    draw();

    const progress = document.querySelector(".scroll-progress span");
    const updateProgress = () => {
      if (!progress) return;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const percentage = distance > 0 ? (window.scrollY / distance) * 100 : 0;
      progress.style.width = `${percentage}%`;
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    const revealTargets = document.querySelectorAll(".hero-text, .hero-card, .highlight-card, .card, .panel, .section-title");
    revealTargets.forEach((element) => element.classList.add("reveal"));

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealTargets.forEach((element) => observer.observe(element));
    } else {
      revealTargets.forEach((element) => element.classList.add("visible"));
    }

    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    const sections = Array.from(navLinks)
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window) {
      const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: "-35% 0px -55%" });
      sections.forEach((section) => sectionObserver.observe(section));
    }
  };

  const handleMessage = (message) => {
    const lower = message.toLowerCase();

    if (/(project|build|portfolio|case study|healthcare|robotics|sql|rag|vision|gan|unspsc)/i.test(lower)) {
      return buildProjectResponse(message);
    }

    if (/(resume|cv)/i.test(lower)) {
      return {
        answer: "You can open my resume from the Resume section. If you want, click 'Explain Resume with Voice' and I will narrate a concise summary.",
        intent: "resume_help",
      };
    }

    if (/(voice|speak|audio|narrate)/i.test(lower)) {
      return {
        answer: "Sure. Click 'Explain Resume with Voice' to hear a female-preferred voice summary.",
        intent: "voice_help",
      };
    }

    if (/(contact|interview|email|reach|hire)/i.test(lower)) {
      return {
        answer: "You can reach me at swathi.sreedhar17@gmail.com or on LinkedIn. I can also suggest projects by role if you tell me the role.",
        intent: "contact_help",
      };
    }

    return {
      answer:
        "I can help with project explanations, role fit, and resume voice summary. Try asking: 'Explain your healthcare project' or 'Explain your SQL project'.",
      intent: "fallback",
    };
  };

  const performIntentAction = (intent) => {
    if (intent === "resume_help") {
      window.open("assets/Lakshmi_Swathi_Sreedhar_Resume.pdf", "_blank", "noopener,noreferrer");
      return;
    }

    if (intent === "voice_help") {
      speakResumeSummary();
    }
  };

  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const message = chatInput.value.trim();
      if (!message) return;

      appendMessage("user", `You: ${message}`);
      sendEvent("assistant_message", { message });

      const reply = handleMessage(message);
      appendMessage("assistant", `Assistant: ${reply.answer}`);
      sendEvent("assistant_reply", {
        intent: reply.intent,
        ...(reply.metadata || {}),
      });

      performIntentAction(reply.intent);
      chatInput.value = "";
    });
  }

  document.querySelectorAll("[data-agentic-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      const prompt = button.getAttribute("data-agentic-prompt") || "";
      if (!prompt || !chatInput || !chatForm) return;
      chatInput.value = prompt;
      chatForm.requestSubmit();
    });
  });

  if (voiceBtn) {
    voiceBtn.addEventListener("click", () => {
      if (!voiceEnabled) {
        initVoice();
      }

      appendMessage("assistant", "Assistant: Playing resume summary now using female-preferred voice when available.");
      sendEvent("voice_resume_clicked");
      speakResumeSummary();
    });
  }

  if (stopVoiceBtn) {
    stopVoiceBtn.addEventListener("click", () => {
      stopResumeVoice();
    });
  }

  initVoice();
  initGalaxy();
  sendEvent("page_view");
  trackClicks();
})();
