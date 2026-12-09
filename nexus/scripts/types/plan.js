export class Plan {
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
