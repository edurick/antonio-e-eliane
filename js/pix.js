/*
 * Gera o código "Pix copia e cola" (BR Code estático) a partir de uma chave.
 * Padrão EMV do Banco Central: https://www.bcb.gov.br/estabilidadefinanceira/pix
 */
(function (root) {
  function semAcento(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .\-]/g, "");
  }

  function campo(id, valor) {
    var tamanho = String(valor.length).padStart(2, "0");
    return id + tamanho + valor;
  }

  // CRC16-CCITT-FALSE (polinômio 0x1021, valor inicial 0xFFFF)
  function crc16(texto) {
    var crc = 0xffff;
    for (var i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) {
        crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  function gerarPayload(opcoes) {
    var chave = String(opcoes.chave).trim();
    var nome = semAcento(opcoes.nome || "").toUpperCase().slice(0, 25) || "RECEBEDOR";
    var cidade = semAcento(opcoes.cidade || "").toUpperCase().slice(0, 15) || "BRASIL";
    var txid = opcoes.txid || "***";

    var conta = campo("00", "br.gov.bcb.pix") + campo("01", chave);
    var payload =
      campo("00", "01") +
      campo("26", conta) +
      campo("52", "0000") +
      campo("53", "986") +
      (opcoes.valor ? campo("54", Number(opcoes.valor).toFixed(2)) : "") +
      campo("58", "BR") +
      campo("59", nome) +
      campo("60", cidade) +
      campo("62", campo("05", txid)) +
      "6304";
    return payload + crc16(payload);
  }

  var api = { gerarPayload: gerarPayload, crc16: crc16 };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Pix = api;
})(this);
