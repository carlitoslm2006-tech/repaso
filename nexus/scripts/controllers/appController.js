import { Game } from "../types/game.js";
import { Plan } from "../types/plan.js";

export class AppController {
  constructor() {
    this.baseUrl = new URL("../../", import.meta.url);
    this.page = document.body.dataset.page;
    this.languageControl = document.querySelector("[data-language]");
    this.themeButton = document.querySelector("[data-theme-button]");
    this.language = localStorage.getItem("nexusLanguage") === "en" ? "en" : "es";
    this.theme = localStorage.getItem("nexusTheme") === "light" ? "light" : "dark";
    this.gamesContainer = document.querySelector("[data-games]");
    this.plansContainer = document.querySelector("[data-plans]");
    this.dialog = document.querySelector("dialog");
    this.games = [];
    this.plans = [];
    this.subscribedPlan = null;
  }

  async loadData(fileName) {
    const response = await fetch(new URL("data/" + fileName, this.baseUrl));
    if (!response.ok) {
      throw new Error("Unable to load " + fileName);
    }
    return response.json();
  }

  async start() {
    document.documentElement.dataset.theme = this.theme;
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
      localStorage.setItem("nexusLanguage", this.language);
      this.render();
    });
    this.themeButton.addEventListener("click", () => {
      this.theme = this.theme === "dark" ? "light" : "dark";
      localStorage.setItem("nexusTheme", this.theme);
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
