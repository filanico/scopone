import { PlayerAlreadyJoinedException, PlayerHasNoSuchCardException, PlayerNotExistingException, PlayerWrongTimeToPlayException } from "./webservice_exceptions";


declare global {
  interface Math { 
    randomIn(min:number,max:number):number;
  }
}

Math.randomIn = (min,max) => {
  return Math.trunc(Math.random()* (max-min) + min);
}

enum Seme {
  COPPE   = "C",
  DENARI  = "D",
  BASTONI = "B",
  SPADE   = "S"
}

class Card{
  title:string
  value:number
  semeShortName:Seme
  semeLongName:string
  constructor(title:string){
    this.value = parseInt(title);
    this.title = title
    this.semeLongName = Object.entries(Seme).filter( e => e[1] === title.replace(/^\d+/g,'') ? e[0] : undefined).map( e => e[0]).filter( x => x !== undefined)[0];
    this.semeShortName = Seme[this.semeLongName as keyof typeof Seme]
  }
  toString():string{
    return (this.value === 1 ? 'asso' : this.value) + " di " + this.semeLongName;
  }
}

class Player {
  name:string;
  companion: Player
  cards:Card[] = [];
  tray: Deck;
  constructor(name:string){
    this.name = name;
  }
  
  hasCard(card:Card){
    return (this.cards.map(c => c.title).includes(card.title));
  }

  putCard(card:Card){
    if(this.hasCard(card)){
      // player has anymore this card.
      this.cards = this.cards.filter(c => c.title !== card.title);
    } else {
      throw new PlayerHasNoSuchCardException(this,card);
    }
    return card;
  }
}

class Deck {
  cards: Card[] = [];
  constructor() {
    this.cards = [
      new Card("1B"),   new Card("1C"),   new Card("1S"),   new Card("1D"),
      new Card("2B"),   new Card("2C"),   new Card("2S"),   new Card("2D"),
      new Card("3B"),   new Card("3C"),   new Card("3S"),   new Card("3D"),
      new Card("4B"),   new Card("4C"),   new Card("4S"),   new Card("4D"),
      new Card("5B"),   new Card("5C"),   new Card("5S"),   new Card("5D"),
      new Card("6B"),   new Card("6C"),   new Card("6S"),   new Card("6D"),
      new Card("7B"),   new Card("7C"),   new Card("7S"),   new Card("7D"),
      new Card("8B"),   new Card("8C"),   new Card("8S"),   new Card("8D"),
      new Card("9B"),   new Card("9C"),   new Card("9S"),   new Card("9D"),
      new Card("10B"),  new Card("10C"),  new Card("10S"),  new Card("10D"), 
    ];
  }
  random(a,b){
    return (Math.trunc(Math.random() * 100) % b + 1) + a;
  }
  shuffle() : Card[]{
    const totItems = this.cards.length;
    let shuffled : Card[]=Array.from({length:totItems}).map( x => undefined);
    let indexes:number[] = [];
    let iShuffledItem = 0;
    do{
      indexes = shuffled.map((v,k) => v === undefined ? k : null).filter(x => x !== null)
      let rdm = Math.randomIn(
        0,
        indexes.length-1
      )
      if(indexes[rdm] !== undefined){
        shuffled[indexes[rdm]] = this.cards[iShuffledItem++];
      }
    }
    while(indexes.length > 0);
    return shuffled;
  }
}





class Game {
  // constants
  readonly N_PLAYERS: number = 4;
  // fields
  deck: Deck = null;
  trays: Deck[] = [];
  playerPivot: Player;
  playerCurrent: Player;
  playerMovesCounter:number = 0;
  players: Player[] = [];
  banned: Player[] = [];
  kicked: Player[] = [];
  ready:boolean = false;
  constructor() {
    this.ready = false;
    console.log("new game created !");
    this.playerAdd("Nicola");
    this.playerAdd("Paolo");
    this.playerAdd("Pasquale");
    this.playerAdd("Antonio")
    this.deck = new Deck();
    this.deck.cards = this.deck.shuffle();
    // deciding companions
    this.players[0].companion = this.players[2]
    this.players[1].companion = this.players[3]
    // assigning trays - where hashed cards will be held
    this.players[0].tray = this.trays[0]
    this.players[2].tray = this.trays[0]
    this.players[1].tray = this.trays[1]
    this.players[3].tray = this.trays[1]
    // deciding card giver (cartaro)
    this.playerPivot = this.players[0];
    // deciding current player
    this.playerCurrent = this.players[0]
    this.trays = [
      new Deck(),
      new Deck()
    ]
    this.ready = true;
    this.updateState();
  }
  isFull(): boolean {
    return this.players.length >= this.N_PLAYERS;
  }
  playerAdd(name: string): Player {
    let player: Player = new Player(name);
    if (this.players.filter((p) => p.name === name).length === 0) {
      // console.log("No other players named as " + name + " were found !")
      this.players.push(player);
      this.updateState();
      console.log(name + " joined game !");
      return player;
    } else {
      // console.log("Another player named as " + name + " was found !")
      throw new PlayerAlreadyJoinedException(player);
    }
    return null;
  }
  playerKick() {}
  playerBan() {}
  playersAll(){
    return this.players;
  }
  playerByName(name:string){
    let [player] = this.playersAll().filter( p => p.name === name);
    if(player === null){
      throw new PlayerNotExistingException(name);
    }
    return player;
  }
  playerPlay(player:Player, card:Card){
    if(this.playerCurrent !== player){
      throw new PlayerWrongTimeToPlayException(player);
    }
    if(player.putCard(card)){
      this.deck.cards.push(card);
      // passing turn to next player
      this.playerCurrent = this.players[(++this.playerMovesCounter) % this.N_PLAYERS];
    }
  }
  updateState(){
    if (this.isFull() && this.ready) {
      this.start();
    }
  }
  start() {
    console.log("match started !");
    this.giveCards([4,4,2])
  }
  giveCards(chunks:number[]) {
    console.log("Giving cards..")
    this.players.forEach( player => {
      chunks.forEach(chunkSize => {
        for (let i: number = 0; i < chunkSize; i++) {
          let card:Card = this.deck.cards.shift();
          console.log(card.toString() + " to " + player.name)
          player.cards.push(card);
        }
      })
    })
  }
  init() {
    // console.log("init..");
    
  }
}


export {
  Card,
  Player,
  Game,
};