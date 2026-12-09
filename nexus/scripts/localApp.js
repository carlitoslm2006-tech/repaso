if (location.protocol === "file:") {
  class Game {
    constructor({ title, genre, description, image, featured }) {
      this.title = title;
      this.genre = genre;
      this.description = description;
      this.image = image;
      this.featured = featured;
    }
  }

  class Plan {
    constructor({ name, price, period, description }) {
      this.name = name;
      this.price = price;
      this.period = period;
      this.description = description;
    }

    formatPrice(language) {
      return new Intl.NumberFormat(language, {
        style: "currency",
        currency: "EUR"
      }).format(this.price);
    }
  }

  const localData = {
    "games.json": [
    {
      "title": "Signal Zero",
      "genre": {
        "es": "Ciencia ficción",
        "en": "Science fiction"
      },
      "description": {
        "es": "Sigue una señal desconocida en un planeta al borde del colapso.",
        "en": "Follow an unknown signal on a planet on the brink of collapse."
      },
      "image": "signal.webp",
      "featured": true
    },
    {
      "title": "Ember Circuit",
      "genre": {
        "es": "Carreras",
        "en": "Racing"
      },
      "description": {
        "es": "Domina circuitos nocturnos en una ciudad iluminada por neones.",
        "en": "Master night circuits in a neon-lit city."
      },
      "image": "ember.webp",
      "featured": true
    },
    {
      "title": "Hollow Summit",
      "genre": {
        "es": "Aventura",
        "en": "Adventure"
      },
      "description": {
        "es": "Escala montañas olvidadas y descubre lo que esconde la niebla.",
        "en": "Climb forgotten mountains and uncover what the mist conceals."
      },
      "image": "summit.webp",
      "featured": true
    },
    {
      "title": "Deep Archive",
      "genre": {
        "es": "Exploración",
        "en": "Exploration"
      },
      "description": {
        "es": "Recupera los archivos de una estación submarina abandonada.",
        "en": "Recover the records of an abandoned underwater station."
      },
      "image": "archive.webp",
      "featured": false
    }
  ],
    "plans.json": [
    {
      "name": {
        "es": "Mensual",
        "en": "Monthly"
      },
      "price": 8.99,
      "period": "month",
      "description": {
        "es": "Acceso a todo el catálogo durante un mes.",
        "en": "Access the full catalog for one month."
      }
    },
    {
      "name": {
        "es": "Anual",
        "en": "Annual"
      },
      "price": 79.99,
      "period": "year",
      "description": {
        "es": "Acceso a todo el catálogo durante un año.",
        "en": "Access the full catalog for one year."
      }
    }
  ],
    "translations.json": {
    "es": {
      "home": "Inicio",
      "catalog": "Catálogo",
      "plans": "Planes",
      "heroLabel": "SUSCRIPCIÓN DE VIDEOJUEGOS",
      "heroTitle": "Tu próxima partida empieza aquí.",
      "heroIntro": "Explora nuevos mundos y encuentra tu próximo juego favorito con Nexus Play.",
      "explore": "Explorar catálogo →",
      "featured": "Juegos destacados",
      "allGames": "Ver catálogo →",
      "catalogIntro": "Descubre los juegos incluidos en Nexus Play.",
      "plansIntro": "Elige cómo quieres disfrutar del catálogo.",
      "payment": "Pago simulado",
      "paymentNote": "Esta demostración no realiza cobros ni solicita datos bancarios.",
      "cancel": "Cancelar",
      "confirm": "Confirmar simulación",
      "success": "Suscripción simulada con éxito:",
      "choose": "Elegir plan",
      "month": "/ mes",
      "year": "/ año",
      "light": "Modo claro",
      "dark": "Modo oscuro",
      "language": "Idioma",
      "navigation": "Navegación",
      "footer": "Proyecto de clase",
      "error": "No se pudieron cargar los datos."
    },
    "en": {
      "home": "Home",
      "catalog": "Catalog",
      "plans": "Plans",
      "heroLabel": "GAMING SUBSCRIPTION",
      "heroTitle": "Your next game starts here.",
      "heroIntro": "Explore new worlds and find your next favorite game with Nexus Play.",
      "explore": "Explore catalog →",
      "featured": "Featured games",
      "allGames": "View catalog →",
      "catalogIntro": "Discover the games included with Nexus Play.",
      "plansIntro": "Choose how you want to enjoy the catalog.",
      "payment": "Simulated payment",
      "paymentNote": "This demo does not charge you or request bank details.",
      "cancel": "Cancel",
      "confirm": "Confirm simulation",
      "success": "Subscription simulated successfully:",
      "choose": "Choose plan",
      "month": "/ month",
      "year": "/ year",
      "light": "Light mode",
      "dark": "Dark mode",
      "language": "Language",
      "navigation": "Navigation",
      "footer": "Class project",
      "error": "The data could not be loaded."
    }
  }
  };

  class AppController {
    constructor() {
      this.baseUrl = new URL("../", document.currentScript.src);
      this.page = document.body.dataset.page;
      this.languageControl = document.querySelector("[data-language]");
      this.themeButton = document.querySelector("[data-theme-button]");
      this.language = this.getPreference("nexusLanguage") === "en" ? "en" : "es";
      this.theme = this.getPreference("nexusTheme") === "light" ? "light" : "dark";
      this.gamesContainer = document.querySelector("[data-games]");
      this.plansContainer = document.querySelector("[data-plans]");
      this.dialog = document.querySelector("dialog");
      this.games = [];
      this.plans = [];
      this.subscribedPlan = null;
    }

    getPreference(key) {
      return new URLSearchParams(location.hash.slice(1)).get(key);
    }

    setPreference(key, value) {
      const url = new URL(location.href);
      const preferences = new URLSearchParams(url.hash.slice(1));
      preferences.set(key, value);
      url.hash = preferences.toString();
      history.replaceState(null, "", url);
      this.updateLinks();
    }

    updateLinks() {
      document.querySelectorAll("a[href]").forEach(link => {
        const url = new URL(link.href);
        url.hash = location.hash;
        link.href = url.href;
      });
    }

    async loadData(fileName) {
      return localData[fileName];
    }

    async start() {
      document.documentElement.dataset.theme = this.theme;
      this.updateLinks();
      try {
        this.translations = await this.loadData("translations.json");
        if (this.gamesContainer) {
          const games = await this.loadData("games.json");
          this.games = games.map(game => new Game(game));
        }
        if (this.plansContainer) {
          const plans = await this.loadData("plans.json");
          this.plans = plans.map(plan => new Plan(plan));
          this.dialog.addEventListener("close", () => {
            if (this.dialog.returnValue === "confirm") {
              this.subscribedPlan = this.selectedPlan;
              this.renderStatus();
            }
          });
        }
        this.bindPreferences();
        this.render();
      } catch {
        const error = document.querySelector(".error");
        error.textContent = this.translations?.[this.language].error ??
          "No se pudieron cargar los datos. / The data could not be loaded.";
        error.hidden = false;
      }
    }

    bindPreferences() {
      this.languageControl.addEventListener("change", () => {
        this.language = this.languageControl.value;
        this.setPreference("nexusLanguage", this.language);
        this.render();
      });
      this.themeButton.addEventListener("click", () => {
        this.theme = this.theme === "dark" ? "light" : "dark";
        this.setPreference("nexusTheme", this.theme);
        this.renderTheme();
      });
    }

    render() {
      const words = this.translations[this.language];
      document.documentElement.lang = this.language;
      document.title = "Nexus Play · " + words[this.page];
      this.languageControl.value = this.language;
      this.languageControl.setAttribute("aria-label", words.language);
      document.querySelector("nav").setAttribute("aria-label", words.navigation);
      document.querySelectorAll("[data-text]").forEach(element => {
        element.textContent = words[element.dataset.text];
      });
      this.renderTheme();
      if (this.gamesContainer) {
        const visibleGames = this.page === "home"
          ? this.games.filter(game => game.featured)
          : this.games;
        this.gamesContainer.replaceChildren(...visibleGames.map(game => this.createGameCard(game)));
      }
      if (this.plansContainer) {
        this.plansContainer.replaceChildren(...this.plans.map(plan => this.createPlanCard(plan)));
        this.renderStatus();
      }
    }

    renderTheme() {
      document.documentElement.dataset.theme = this.theme;
      const nextTheme = this.theme === "dark" ? "light" : "dark";
      this.themeButton.textContent = this.translations[this.language][nextTheme];
    }

    createElement(tag, text, className = "") {
      const element = document.createElement(tag);
      element.textContent = text;
      element.className = className;
      return element;
    }

    createGameCard(game) {
      const card = this.createElement("article", "", "card");
      const image = document.createElement("img");
      image.src = new URL("resources/" + game.image, this.baseUrl);
      image.alt = "";
      image.loading = "lazy";
      const content = this.createElement("div", "", "cardContent");
      const heading = this.page === "home" ? "h3" : "h2";
      content.append(
        this.createElement("p", game.genre[this.language], "eyebrow"),
        this.createElement(heading, game.title),
        this.createElement("p", game.description[this.language])
      );
      card.append(image, content);
      return card;
    }

    createPlanCard(plan) {
      const words = this.translations[this.language];
      const card = this.createElement("article", "", "card cardContent plan");
      const price = this.createElement("p", plan.formatPrice(this.language), "price");
      price.append(this.createElement("span", " " + words[plan.period]));
      const button = this.createElement("button", words.choose);
      button.type = "button";
      button.addEventListener("click", () => this.openPayment(plan));
      card.append(
        this.createElement("h2", plan.name[this.language]),
        price,
        this.createElement("p", plan.description[this.language]),
        button
      );
      return card;
    }

    openPayment(plan) {
      const words = this.translations[this.language];
      this.selectedPlan = plan;
      this.dialog.returnValue = "";
      this.dialog.querySelector("[data-order]").textContent =
        plan.name[this.language] + " · " + plan.formatPrice(this.language) + " " + words[plan.period];
      this.dialog.showModal();
    }

    renderStatus() {
      if (this.subscribedPlan) {
        const words = this.translations[this.language];
        document.querySelector(".status").textContent =
          words.success + " " + this.subscribedPlan.name[this.language];
      }
    }
  }

  const app = new AppController();
  app.start();
}
