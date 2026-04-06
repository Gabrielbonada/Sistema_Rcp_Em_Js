//importação das bibliotecas

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

//importação dos models de banco de dados 

const ParadaCardiaca = require("./models/Paradascardiacas");
const Profissional = require("./models/Profissional");
const { error } = require("console");
const { json } = require("body-parser");

const app = express();

// MIDDLEWARE //

// permite receber json no body da requisação //

app.use(express.json());

//para servir pastas com o nome public 

app.use(express.static(path.join(__dirname, "public")));

//conexão com o mongo // 



mongoose.connect("mongodb://localhost:27017/Parada_cardiaca")
.then(() => console.log("conectado com sucesso na porta 3000")) 
.catch((error) => console.log("erro ao se conectar", error) )


// ════════════════════════════════════════════════════════════
// ROTAS — PARADA CARDÍACA
// REST: GET = buscar | POST = criar | PATCH = atualizar parcial | PUT = substituir
// ════════════════════════════════════════════════════════════

// ── INICIAR nova parada cardíaca ─────────────────────────────

app.post("/api/parada", async (req , res) => {

    try{
        const parada = new ParadaCardiaca({
            ...req.body, 
            HorarioInicio : new Date,
            status : "ativa"
        });

        await palavra.save();  //essa função sempre para salvar no mongodb
        res.status(201).json(parada);
    }catch(erro){
        res.status(400).json({erro : erro.mensagem});
    }
});

// ── BUSCAR todas as paradas ──────────────────────────────────

app.get("/api/parada", async (req, res)=> {

    try{
        const paradas = await ParadaCardiaca.find() // serve para procurar nas coleções do mongodb
        .populate("equipe", "nome cargo") // substitui os ids por outros nas coleções permitindo ter informações mais completas
        .sort({HorarioInicio : -1}); // ordenar e retornar o array com os horarios (-1 e um valor para retornar decresente e 1 é para retornar ao valor crescente )
        res.json(paradas);
    }catch(erro){
        res.status(500).json({erro : erro.mensagem});
    }

})

// ── BUSCAR uma parada por ID ─────────────────────────────────

app.get("/api/parada/:id", async (req , res) => {

    try{
        const parada = await ParadaCardiaca.findById(req.params.id)
        .populate("equipe", "nome cargo registro");
        if (!parada) return res.status(404).json({erro: "parada não encontrada"});
        res.json(parada)

    }catch(erro){
        res.status(500).json({erro : erro.mensagem});
    }
})

// ── ENCERRAR parada ──────────────────────────────────────────

app.patch("/api/parada/:id/encerrar", async (req , res) => {

    try{
        const parada = await ParadaCardiaca.findById(req.params.id)
        if(!parada) return res.status(500).json({error: "parada não encontrada"})

            const horaPartida = new Date();

            const duracaoMs = horaPartida - parada.HorarioInicio
            const duracaototalMs = Math.round(duracaoMs/ 60000);

            parada.horaPartida = horaPartida;
            parada.duracaototalMs = duracaototalMs;
            parada.status = "encerrada"
            parada.desfecho = req.body.desfecho || "obito"

            await parada.save();
            res.json(parada);
    }catch (erro){
        res.status(400).json({erro: erro.mensagem})

    }

})



//ROTAS 

app.post("/api/parada/:id/rcp/iniciar", async (req , res ) => {
  
    try{
        const parada = await ParadaCardiaca.findById(req.params.id)
        if(!parada) return res.status(404).json({error: "parada não encontrada"});

        const numeroCiclo = parada.ciclosRCP.length + 1;
        

    }catch

})