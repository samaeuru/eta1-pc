/* SAMAE Urussanga – ETA 1 • parâmetros (da ficha REV20 e do MENU do controle) – (17/12/2026) motobombas do Rio Maior: MB-01 100 cv, MB-02 100 cv, MB-03 40 cv */
'use strict';
const CFG = {
 "versaoFicha": "REV20",
 "equipePadrao": [
  "Leandro Rosa de Almeida",
  "Luis Felipe da Silva da Silveira",
  "Dilnei Bloemer Pereira",
  "Lucas Becker Cancellier",
  "Valdecir A. Amoroso",
  "Saymon Laurindo Campos",
  "Bruno Zanoni Coelho",
  ""
 ],
 "vazoes": [
  27.41,
  31.77,
  36.36,
  39.54,
  42.81,
  46.17,
  51.38,
  54.97,
  58.63
 ],
 "motivos": [
  "Falta de energia",
  "Manutenção/conserto na ETA",
  "Manutenção/conserto de adutora",
  "Descarga de adutora",
  "Lavagem de floculadores/decantadores",
  "Reservatórios cheios",
  "Turbidez alta na água bruta",
  "Falta de água na captação",
  "Demanda",
  "Vazão de cobertura",
  "Outro (ver observações)"
 ],
 "bombas": [
  {
   "nome": "MB-01 (100 cv)",
   "cv": 100,
   "ls": 20
  },
  {
   "nome": "MB-02 (100 cv)",
   "cv": 100,
   "ls": 20
  },
  {
   "nome": "MB-03 (40 cv)",
   "cv": 40,
   "ls": 20
  }
 ],
 "difR2": 0.45,
 "fluor": {
  "dose": 0.8,
  "fator": 1.65,
  "conc": 0.63
 },
 "sulfato": {
  "conc": 5,
  "doses": [
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   13,
   14,
   15,
   16,
   17,
   18,
   19,
   20,
   25,
   30,
   35,
   40,
   45,
   50
  ]
 },
 "parshall": {
  "k": 637.674,
  "n": 1.54988
 },
 "produtos": [
  {
   "id": "sulf",
   "l1": "Sulfato",
   "l2": "de alumínio",
   "col": "R"
  },
  {
   "id": "flu",
   "l1": "Fluossilicato",
   "l2": "de sódio",
   "col": "S"
  },
  {
   "id": "bar",
   "l1": "Barrilha",
   "l2": "leve",
   "col": "T"
  },
  {
   "id": "cal",
   "l1": "Cal",
   "l2": "hidratada",
   "col": "U"
  },
  {
   "id": "hip",
   "l1": "Hipoclorito",
   "l2": "de sódio",
   "col": "V"
  }
 ],
 "floc": {
  "unidades": [
   "Floculador 1",
   "Floculador 2",
   "Decantador 1",
   "Decantador 2"
  ],
  "servicos": [
   "Lavagem completa",
   "Descarga de lodo",
   "Limpeza parcial",
   "Outro"
  ]
 },
 "justHoras": [
  "Cobertura de falta de colega",
  "Cobertura de férias",
  "Troca de turno / escala",
  "Ocorrência operacional (turbidez, reservação baixa, parada, conserto, falta de energia)",
  "Lavagem de filtros, floculadores ou decantadores",
  "Recebimento de produtos químicos",
  "Manutenção na ETA",
  "Plantão de fim de semana / feriado",
  "Convocação da chefia"
 ],
 "cloroKg": 68,
 "vazaoLavagem": 55.56
};
