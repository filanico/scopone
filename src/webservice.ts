import express, {Request, Response} from 'express';
import { Card, Game, Player } from './Scopone';
const server = express();
const port = 3000;

let game:Game;
let response = () => ({errors:[],success:true})

server.get("/game/state",(req,res)=>{
    res.json({
        players: game.playersAll(),
        full: game.isFull(),
        deck: game.deck,
        banned: game.banned,
        kicked: game.kicked,
        cartaro: game.playerPivot,
        currentPlayer: game.playerCurrent,
    })
})
server.get("/game/new",(req,res)=>{
    res.send("Game, created")
    game = new Game();
})
server.get("/game/players/list",(req,res)=>{
    res.send(game.playersAll());
})
server.get("/game/players/:playerName/play/:card",(req,res)=>{
    let _response = response();
    
    let card:Card = null;
    let player:Player = null;
    try{
        player = game.playerByName(req.params.playerName);
        card = new Card(req.params.card);
        game.playerPlay(player,card);
    } catch (e){
        if(e.name === 'PlayerNotExistingException'){
            _response.success = false;
            _response.errors.push(
              "No such player (" + req.params.playerName + " !"
            );            
        } else if(e.name === 'PlayerHasNoSuchCardException'){
            _response.success = false;
            _response.errors.push(
              "player " + req.params.playerName + " doesn't own card " +card.toString()+ "!"
            );
        } else if(e.name === 'PlayerWrongTimeToPlayException'){
            _response.success = false;
            _response.errors.push(
              `player ${player.name} blocked: not his turn !`
            );
        }
    }
    res.json(_response);
})
server.get("/game/join",(req:Request,res:Response)=>{
    let _response = response();
    console.log("/game/join")
    if(!game.isFull()){
        console.log("not full...")
        let player = null;
        try{
            console.log("attempt to add player " + req.query.name)
            // console.log({game:game.playerAdd})
            player = game.playerAdd(req.query.name as string);
            console.log({player});
            _response.success = player !== null;
        }
        catch(e){
            console.log(e);
            _response.errors.push(e.player.name + " già presente !");
        }
        
    }
    res.send(_response)
})

server.listen(port, () => {
  console.log("Server started at port " + port);
  game = new Game();
});