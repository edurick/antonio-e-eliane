/*
 * Todos os dados do convite ficam aqui.
 * Para mudar qualquer informação, edite só este arquivo.
 */
window.CONVITE = {
  noiva: "Eliane",
  noivo: "Antônio",

  // Data e hora da cerimônia (horário de Brasília)
  dataHora: "2027-04-10T19:30:00-03:00",
  diaTexto: "10",
  mesTexto: "abril",
  anoTexto: "2027",
  diaSemana: "Sábado",
  horaTexto: "19h30",
  dataCurta: "10.04.2027",

  local: {
    nome: "Igreja São Pedro Apóstolo",
    complemento: "Matriz de Ivoti",
    mapsBusca: "Igreja São Pedro Apóstolo, Matriz de Ivoti",
  },

  // Recepção, logo após a cerimônia
  festa: {
    titulo: "Recepção",
    quando: "Logo após a cerimônia",
    endereco: "Rua Pedro A. Enzweiler, 550",
    bairroCidade: "Travessão, Dois Irmãos / RS",
    mapsBusca: "Rua Pedro A. Enzweiler, 550, Travessão, Dois Irmãos - RS",
  },

  // Confirmação de presença pelo WhatsApp da Eliane
  whatsapp: "5551999488892",
  mensagemConfirmacao:
    "Olá, Eliane! Confirmo minha presença no seu casamento com o Antônio, no dia 10/04/2027. 💙\nNome(s): ",

  // Pix. Enquanto a chave estiver vazia, o convite mostra um aviso no lugar do QR code.
  pix: {
    chave: "66493544068",            // ex.: CPF só números, e-mail, celular no formato +5551999999999 ou chave aleatória
    nomeRecebedor: "Eliane", // nome como aparece no banco (até 25 letras, sem acento é aplicado automaticamente)
    cidade: "Ivoti",
  },

  musica: "assets/musica.mp3",
};
