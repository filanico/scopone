import { Card, Player } from "./Scopone";

export class PlayerException extends Error {
  player: Player;
  constructor(player: Player, message: string) {
    super(message);
    this.name = new.target.name;
    this.player = player;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class PlayerNotExistingException extends Error {
  constructor(playerName: string) {
    super(`Player ${playerName} does not exist`);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class PlayerAlreadyJoinedException extends PlayerException {
  constructor(player: Player) {
    super(player, `Player ${player} already joined`);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class PlayerWrongTimeToPlayException extends PlayerException {
  constructor(player: Player) {
    super(player, `It's not the right time for player ${player}`);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class PlayerHasNoSuchCardException extends PlayerException {
  card: Card;
  constructor(player: Player, card: Card) {
    super(player, `Player ${player.name} does not own card ${card.toString()}`);
    this.card = card;
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}