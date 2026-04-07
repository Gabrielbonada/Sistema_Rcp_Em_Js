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
    .catch((error) => console.log("erro ao se conectar", error))


// ════════════════════════════════════════════════════════════
// ROTAS — PARADA CARDÍACA
// REST: GET = buscar | POST = criar | PATCH = atualizar parcial | PUT = substituir
// ════════════════════════════════════════════════════════════

// ── INICIAR nova parada cardíaca ─────────────────────────────

app.post("/api/parada", async (req, res) => {

    try {
        const parada = new ParadaCardiaca({
            ...req.body,
            HorarioInicio: new Date,
            status: "ativa"
        });

        await palavra.save();  //essa função sempre para salvar no mongodb
        res.status(201).json(parada);
    } catch (erro) {
        res.status(400).json({ erro: erro.mensagem });
    }
});

// ── BUSCAR todas as paradas ──────────────────────────────────

app.get("/api/parada", async (req, res) => {

    try {
        const paradas = await ParadaCardiaca.find() // serve para procurar nas coleções do mongodb
            .populate("equipe", "nome cargo") // substitui os ids por outros nas coleções permitindo ter informações mais completas
            .sort({ HorarioInicio: -1 }); // ordenar e retornar o array com os horarios (-1 e um valor para retornar decresente e 1 é para retornar ao valor crescente )
        res.json(paradas);
    } catch (erro) {
        res.status(500).json({ erro: erro.mensagem });
    }

})

// ── BUSCAR uma parada por ID ─────────────────────────────────

app.get("/api/parada/:id", async (req, res) => {

    try {
        const parada = await ParadaCardiaca.findById(req.params.id)
            .populate("equipe", "nome cargo registro");
        if (!parada) return res.status(404).json({ erro: "parada não encontrada" });
        res.json(parada)

    } catch (erro) {
        res.status(500).json({ erro: erro.mensagem });
    }
})

// ── ENCERRAR parada ──────────────────────────────────────────

app.patch("/api/parada/:id/encerrar", async (req, res) => {

    try {
        const parada = await ParadaCardiaca.findById(req.params.id)
        if (!parada) return res.status(500).json({ error: "parada não encontrada" })

        const horaPartida = new Date();

        const duracaoMs = horaPartida - parada.HorarioInicio
        const duracaototalMs = Math.round(duracaoMs / 60000);

        parada.horaPartida = horaPartida;
        parada.duracaototalMs = duracaototalMs;
        parada.status = "encerrada"
        parada.desfecho = req.body.desfecho || "obito"

        await parada.save();
        res.json(parada);
    } catch (erro) {
        res.status(400).json({ erro: erro.mensagem })

    }

})



//ROTAS 

app.post("/api/parada/:id/rcp/iniciar", async (req, res) => {

    try {
        const parada = await ParadaCardiaca.findById(req.params.id)
        if (!parada) return res.status(404).json({ error: "parada não encontrada" });

        const numeroCiclo = parada.ciclosRCP.length + 1;

        parada.ciclosRCP.push({
            numero: numeroCiclo,
            inicio: new Date(),
            reponsavel: req.body.responsavel || "não informado"

        });

        await parada.save();

        const cicloAtual = parada.ciclosRCP[parada.ciclosRCP.length - 1];
        res.status(200).json([parada, cicloAtual]);


    } catch (erro) {
        res.status(400).json({ erro: erro.menssagem })
    }
});


// ── ENCERRAR ciclo ──────────────────────────────────────────

app.path("/api/parada/:id/rcp/:cicloId/encerrar", async (req, res) => {

    try {
        const parada = await ParadaCardiaca.findById(req.params.id);
        if (!parada) return res.status(404).json({ error: "parada não encontrada" })
        const ciclo = parada.ciclosRCP.id(req.params.cicloId);
        if (!ciclo) return res.status(404).json({ error: " ciclo não encontrado" })

        const fim = new Date();
        ciclo.fim = fim;
        ciclo.duracaoSegundos = Math.round((fim - ciclo.inicio) / 1000);

        await parada.save();
        res.json({ ciclo, parada });
    } catch (erro) {
        res.status(400).json({ erro: erro.mensagem })
    }

})

app.post("/api/parada/:id/medicacao", async (req, res) => {
  try {
    const parada = await ParadaCardiaca.findById(req.params.id);
    if (!parada) return res.status(404).json({ erro: "Parada não encontrada" });
 
    const { nome, doseML, concentracaoMGML, usuario } = req.body;
 
    const doseMG = doseML && concentracaoMGML 
      ? parseFloat((doseML * concentracaoMGML).toFixed(2)) 
      : null;
 
    parada.medicacoes.push({
      nome,
      doseML,
      doseMG,
      concentracaoMGML,
      usuario,
      horaAdministracao: new Date()  
    });
 
    await parada.save();
    res.status(201).json(parada.medicacoes[parada.medicacoes.length - 1]);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post ("/api/parada/:id/desfribrilacao", async (req , res)=>{

    try{
        const parada = await ParadaCardiaca.findById(req.params.id);
        if(!parada) return res.status(404).json({erro: "erro ao encontrar parada"})
        
        const {joules , tipo , usuario} = req.body
        
        parada.desfibrilacoes.push({
            joules,
            tipo : tipo || "bifasico",
            usuario ,
            horario : new Date()
        })

        await parada.save();
        res.status(200).json(parada.desfibrilacoes[parada.desfibrilacoes.length -1])

    }catch(erro){
        res.status(400).json({erro: erro.mensagem})
    }

})


// ── Rota para profissionais  ──────────────────────────────────────────
// ── criando um profissional  ──────────────────────────────────────────

app.post("/api/profissional", async (req, res)=> {

    try{
        const prof = new Profissional (req.body);
        await prof.save();
        res.status(201).json(prof);
    }catch(erro){
        res.status(400).json({erro: erro.mensagem})
    }
});

// ── listar profissionais  ──────────────────────────────────────────

app.get("/api/profissional", async (req, res) => {

    try{
        const profissionais = await Profissional.find({ativo: true}).sort({nome : 1})
        res.json(profissionais);
    }catch(erro){
        res.json(400).json({erro: erro.mensagem})
    }

})

app.patch("/api/parada/:id/equipe", async (req, res) => {
  try {
    const parada = await ParadaCardiaca.findById(req.params.id);
    if (!parada) return res.status(404).json({ erro: "Parada não encontrada" });
 
    const { profissionalId } = req.body;
 
    // Evita duplicata na equipe
    if (!parada.equipe.includes(profissionalId)) {
      parada.equipe.push(profissionalId);
      await parada.save();
    }
 
    // Popula e retorna a equipe atualizada
    await parada.populate("equipe", "nome cargo");
    res.json(parada.equipe);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ── INICIA O SERVIDOR ────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚑 Servidor rodando na porta ${PORT}`);
  console.log(`   Acesse: http://localhost:${PORT}`);
});