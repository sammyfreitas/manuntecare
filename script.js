const API_BASE = "http://localhost:8080";

const entidades = {
  tipoServico: {
    nome: "Tipo de Serviço",
    endpoint: "/tipos-servico",
    icone: "fa-list-check",
    campos: [
      { name: "nome", label: "Nome", type: "text", required: true, icon: "fa-tag" },
      { name: "descricao", label: "Descrição", type: "textarea", required: false, full: true, icon: "fa-align-left" }
    ]
  },

  equipamento: {
    nome: "Equipamento",
    endpoint: "/equipamentos",
    icone: "fa-toolbox",
    campos: [
      { name: "nome", label: "Nome", type: "text", required: true, icon: "fa-screwdriver-wrench" },
      { name: "modelo", label: "Modelo", type: "text", required: false, icon: "fa-microchip" },
      { name: "patrimonio", label: "Patrimônio", type: "text", required: false, icon: "fa-barcode" }
    ]
  },

  tecnico: {
    nome: "Técnico",
    endpoint: "/tecnicos",
    icone: "fa-user-gear",
    campos: [
      { name: "nome", label: "Nome", type: "text", required: true, icon: "fa-user" },
      { name: "matricula", label: "Matrícula", type: "text", required: true, icon: "fa-id-badge" }
    ]
  },

  ordemServico: {
    nome: "Ordem de Serviço",
    endpoint: "/ordens-servico",
    icone: "fa-clipboard-list",
    campos: [
      { name: "numeroOs", label: "Número da OS", type: "text", required: true, icon: "fa-hashtag" },
      { name: "dataHora", label: "Data e Hora", type: "datetime-local", required: true, icon: "fa-calendar-days" },
      { name: "local", label: "Local", type: "text", required: true, icon: "fa-location-dot" },
      { name: "descricao", label: "Descrição do Serviço", type: "textarea", required: true, full: true, icon: "fa-file-lines" },
      { name: "tipoServicoId", label: "Tipo de Serviço", type: "select", required: true, source: "/tipos-servico", icon: "fa-list-check" },
      { name: "equipamentoId", label: "Equipamento", type: "select", required: true, source: "/equipamentos", icon: "fa-toolbox" }
    ]
  },

  ordemTecnico: {
    nome: "Ordem x Técnico",
    endpoint: "/ordens-tecnicos",
    icone: "fa-people-group",
    campos: [
      { name: "ordemServicoId", label: "Ordem de Serviço", type: "select", required: true, source: "/ordens-servico", icon: "fa-clipboard-list" },
      { name: "tecnicoId", label: "Técnico", type: "select", required: true, source: "/tecnicos", icon: "fa-user-gear" }
    ]
  }
};

let acaoAtual = "cadastrar";

const entidadeSelect = document.getElementById("entidadeSelect");
const crudForm = document.getElementById("crudForm");
const tituloFormulario = document.getElementById("tituloFormulario");
const resultado = document.getElementById("resultado");
const mensagem = document.getElementById("mensagem");
const btnExecutar = document.getElementById("btnExecutar");
const btnLimpar = document.getElementById("btnLimpar");
const btnAtualizarLista = document.getElementById("btnAtualizarLista");
const botoesAcao = document.querySelectorAll(".acao-btn");

document.addEventListener("DOMContentLoaded", async () => {
  configurarEventos();
  await montarFormulario();
});

function configurarEventos() {
  entidadeSelect.addEventListener("change", async () => {
    await montarFormulario();
  });

  botoesAcao.forEach((botao) => {
    botao.addEventListener("click", async () => {
      botoesAcao.forEach((b) => b.classList.remove("ativo"));
      botao.classList.add("ativo");
      acaoAtual = botao.dataset.acao;
      await montarFormulario();
    });
  });

  btnExecutar.addEventListener("click", executarAcao);

  btnLimpar.addEventListener("click", () => {
    limparFormulario();
  });

  btnAtualizarLista.addEventListener("click", async () => {
    await listarRegistros();
  });
}

async function montarFormulario() {
  const chave = entidadeSelect.value;
  const entidade = entidades[chave];

  tituloFormulario.innerHTML = `${capitalize(acaoAtual)} ${entidade.nome}`;
  crudForm.innerHTML = "";

  if (acaoAtual === "alterar" || acaoAtual === "deletar") {
    const campoId = await criarCampo({
      name: "id",
      label: "ID do registro",
      type: "number",
      required: true,
      icon: "fa-key"
    });
    crudForm.appendChild(campoId);
  }

  if (acaoAtual !== "deletar" && acaoAtual !== "listar") {
    for (const campo of entidade.campos) {
      const elemento = await criarCampo(campo);
      crudForm.appendChild(elemento);
    }
  }

  btnExecutar.innerHTML = `<i class="fa-solid fa-play"></i> ${capitalize(acaoAtual)}`;

  if (acaoAtual === "listar") {
    crudForm.innerHTML = `
      <div class="coluna-total resultado-vazio">
        <i class="fa-solid fa-table-list"></i>
        <p>Clique em <strong>Executar</strong> para listar os registros de <strong>${entidade.nome}</strong>.</p>
      </div>
    `;
  }

  if (acaoAtual === "deletar") {
    const aviso = document.createElement("div");
    aviso.className = "coluna-total resultado-vazio";
    aviso.innerHTML = `
      <i class="fa-solid fa-triangle-exclamation"></i>
      <p>Informe o <strong>ID</strong> do registro que deseja deletar em <strong>${entidade.nome}</strong>.</p>
    `;
    crudForm.appendChild(aviso);
  }

  esconderMensagem();
}

async function criarCampo(campo) {
  const wrapper = document.createElement("div");
  wrapper.className = "grupo-campo";
  if (campo.full) wrapper.classList.add("coluna-total");

  const label = document.createElement("label");
  label.setAttribute("for", campo.name);
  label.innerHTML = `<i class="fa-solid ${campo.icon || "fa-pen"}"></i> ${campo.label}`;

  let input;

  if (campo.type === "textarea") {
    input = document.createElement("textarea");
  } else if (campo.type === "select") {
    input = document.createElement("select");
    await preencherSelect(input, campo);
  } else {
    input = document.createElement("input");
    input.type = campo.type;
  }

  input.id = campo.name;
  input.name = campo.name;

  if (campo.required) {
    input.required = true;
  }

  wrapper.appendChild(label);
  wrapper.appendChild(input);

  return wrapper;
}

async function preencherSelect(select, campo) {
  select.innerHTML = `<option value="">Selecione</option>`;

  try {
    const response = await fetch(API_BASE + campo.source);
    if (!response.ok) {
      throw new Error("Falha ao carregar opções.");
    }

    const dados = await response.json();

    dados.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;

      if (campo.name === "tipoServicoId") {
        option.textContent = `${item.id} - ${item.nome}`;
      } else if (campo.name === "equipamentoId") {
        option.textContent = `${item.id} - ${item.nome}`;
      } else if (campo.name === "ordemServicoId") {
        option.textContent = `${item.id} - ${item.numeroOs}`;
      } else if (campo.name === "tecnicoId") {
        option.textContent = `${item.id} - ${item.nome} (${item.matricula})`;
      } else {
        option.textContent = `${item.id}`;
      }

      select.appendChild(option);
    });
  } catch (error) {
    mostrarMensagem("Erro ao carregar opções dos relacionamentos.", true);
  }
}

function coletarDadosFormulario() {
  const chave = entidadeSelect.value;
  const entidade = entidades[chave];
  const dados = {};

  const idField = document.getElementById("id");
  const id = idField ? idField.value.trim() : null;

  if (acaoAtual === "alterar" || acaoAtual === "deletar") {
    if (!id) {
      throw new Error("Informe o ID do registro.");
    }
  }

  if (acaoAtual === "deletar" || acaoAtual === "listar") {
    return { id, body: null };
  }

  for (const campo of entidade.campos) {
    const elemento = document.getElementById(campo.name);
    const valor = elemento ? elemento.value.trim() : "";

    if (campo.required && !valor) {
      throw new Error(`Preencha o campo ${campo.label}.`);
    }

    dados[campo.name] = valor;
  }

  const body = montarPayload(chave, dados);
  return { id, body };
}

function montarPayload(chave, dados) {
  switch (chave) {
    case "tipoServico":
      return {
        nome: dados.nome,
        descricao: dados.descricao
      };

    case "equipamento":
      return {
        nome: dados.nome,
        modelo: dados.modelo,
        patrimonio: dados.patrimonio
      };

    case "tecnico":
      return {
        nome: dados.nome,
        matricula: dados.matricula
      };

    case "ordemServico":
      return {
        numeroOs: dados.numeroOs,
        dataHora: ajustarDatetimeParaApi(dados.dataHora),
        local: dados.local,
        descricao: dados.descricao,
        tipoServico: {
          id: Number(dados.tipoServicoId)
        },
        equipamento: {
          id: Number(dados.equipamentoId)
        }
      };

    case "ordemTecnico":
      return {
        ordemServico: {
          id: Number(dados.ordemServicoId)
        },
        tecnico: {
          id: Number(dados.tecnicoId)
        }
      };

    default:
      return dados;
  }
}

async function executarAcao(event) {
  event.preventDefault();
  esconderMensagem();

  const chave = entidadeSelect.value;
  const entidade = entidades[chave];
  const endpoint = API_BASE + entidade.endpoint;

  try {
    const { id, body } = coletarDadosFormulario();

    if (acaoAtual === "cadastrar") {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      await tratarResposta(response, "Cadastro realizado com sucesso.");
      await listarRegistros();
      limparFormulario();
      return;
    }

    if (acaoAtual === "alterar") {
      const response = await fetch(`${endpoint}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      await tratarResposta(response, "Registro alterado com sucesso.");
      await listarRegistros();
      limparFormulario();
      return;
    }

    if (acaoAtual === "deletar") {
      const confirmar = confirm("Tem certeza que deseja deletar este registro?");
      if (!confirmar) return;

      const response = await fetch(`${endpoint}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Não foi possível deletar o registro.");
      }

      mostrarMensagem("Registro deletado com sucesso.");
      await listarRegistros();
      limparFormulario();
      return;
    }

    if (acaoAtual === "listar") {
      await listarRegistros();
      return;
    }
  } catch (error) {
    mostrarMensagem(error.message || "Ocorreu um erro inesperado.", true);
  }
}

async function tratarResposta(response, mensagemSucesso) {
  if (!response.ok) {
    let erroTexto = "Erro ao processar a requisição.";

    try {
      const erroJson = await response.json();
      erroTexto = erroJson.message || JSON.stringify(erroJson);
    } catch {
      try {
        erroTexto = await response.text();
      } catch {
        erroTexto = "Erro desconhecido.";
      }
    }

    throw new Error(erroTexto || "Falha na operação.");
  }

  mostrarMensagem(mensagemSucesso);
}

async function listarRegistros() {
  esconderMensagem();

  const chave = entidadeSelect.value;
  const entidade = entidades[chave];
  const endpoint = API_BASE + entidade.endpoint;

  try {
    resultado.innerHTML = `
      <div class="resultado-vazio">
        <i class="fa-solid fa-spinner fa-spin"></i>
        <p>Carregando dados...</p>
      </div>
    `;

    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error("Não foi possível listar os registros.");
    }

    const dados = await response.json();

    if (!Array.isArray(dados) || dados.length === 0) {
      resultado.innerHTML = `
        <div class="resultado-vazio">
          <i class="fa-solid fa-box-open"></i>
          <p>Nenhum registro encontrado em ${entidade.nome}.</p>
        </div>
      `;
      return;
    }

    renderizarTabela(chave, dados);
  } catch (error) {
    resultado.innerHTML = `
      <div class="resultado-vazio">
        <i class="fa-solid fa-circle-exclamation"></i>
        <p>Erro ao carregar os dados.</p>
      </div>
    `;
    mostrarMensagem(error.message || "Erro ao listar registros.", true);
  }
}

function renderizarTabela(chave, dados) {
  let colunas = [];
  let linhas = [];

  if (chave === "tipoServico") {
    colunas = ["ID", "Nome", "Descrição"];
    linhas = dados.map(item => [
      item.id,
      item.nome ?? "",
      item.descricao ?? ""
    ]);
  }

  if (chave === "equipamento") {
    colunas = ["ID", "Nome", "Modelo", "Patrimônio"];
    linhas = dados.map(item => [
      item.id,
      item.nome ?? "",
      item.modelo ?? "",
      item.patrimonio ?? ""
    ]);
  }

  if (chave === "tecnico") {
    colunas = ["ID", "Nome", "Matrícula"];
    linhas = dados.map(item => [
      item.id,
      item.nome ?? "",
      item.matricula ?? ""
    ]);
  }

  if (chave === "ordemServico") {
    colunas = ["ID", "Número OS", "Data e Hora", "Local", "Descrição", "Tipo de Serviço", "Equipamento"];
    linhas = dados.map(item => [
      item.id,
      item.numeroOs ?? "",
      formatarDataHora(item.dataHora),
      item.local ?? "",
      item.descricao ?? "",
      item.tipoServico?.nome ?? "",
      item.equipamento?.nome ?? ""
    ]);
  }

  if (chave === "ordemTecnico") {
    colunas = ["ID", "ID Ordem", "Número OS", "ID Técnico", "Nome do Técnico", "Matrícula"];
    linhas = dados.map(item => [
      item.id,
      item.ordemServico?.id ?? "",
      item.ordemServico?.numeroOs ?? "",
      item.tecnico?.id ?? "",
      item.tecnico?.nome ?? "",
      item.tecnico?.matricula ?? ""
    ]);
  }

  resultado.innerHTML = `
    <div class="tabela-responsiva">
      <table>
        <thead>
          <tr>
            ${colunas.map(coluna => `<th>${coluna}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${linhas.map(linha => `
            <tr>
              ${linha.map(valor => `<td>${valor}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function limparFormulario() {
  const campos = crudForm.querySelectorAll("input, textarea, select");
  campos.forEach((campo) => {
    campo.value = "";
  });
  esconderMensagem();
}

function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto;
  mensagem.classList.remove("oculto", "sucesso", "erro");
  mensagem.classList.add(erro ? "erro" : "sucesso");
}

function esconderMensagem() {
  mensagem.classList.add("oculto");
  mensagem.textContent = "";
  mensagem.classList.remove("sucesso", "erro");
}

function capitalize(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function ajustarDatetimeParaApi(valor) {
  return valor ? `${valor}:00` : "";
}

function formatarDataHora(valor) {
  if (!valor) return "";

  try {
    const data = new Date(valor);
    return data.toLocaleString("pt-BR");
  } catch {
    return valor;
  }
}