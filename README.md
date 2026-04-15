# 🌎 Manuntecare

![Java](https://img.shields.io/badge/Java-17-blue)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-green)
![MySQL](https://img.shields.io/badge/MySQL-Database-orange)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)

---

## 🎓 Contexto Acadêmico

Sistema CRUD com API's rest desenvolvido como projeto final do curso de Programador Back-End. 

**Aluna:** Kamila Da Silva Florindo  
**Turma:** T. QUA03062026U059  
**Período:** Fev/26 a Abr/26  

---

## 👨‍🏫 Orientação

Professor: **Anthony Freitas**

O professor forneceu uma base de front-end para integração com o back-end, permitindo foco no desenvolvimento da API e regras de negócio.

---

## 🌐 Acesso ao Sistema

👉 Front-end:  
https://sammyfreitas.github.io/manuntecare/

👉 API:  
Em breve no Railway
Base URL da API: https://manuntecare-production.up.railway.app
---

## 🚀 Funcionalidades

✔ Cadastro de Técnicos  
✔ Cadastro de Tipos de Serviço  
✔ Cadastro de Equipamentos  
✔ Cadastro de Ordens de Serviço  
✔ Associação entre Ordem de Serviço e Técnico  
✔ Listagem de dados  
✔ Busca por ID  
✔ Atualização de registros  
✔ Exclusão de dados  

---

## 🛠 Tecnologias utilizadas

### 🔹 Back-end
- Java 17
- Spring Boot
- Spring Data JPA
- MySQL

### 🔹 Front-end
- HTML5
- CSS3
- JavaScript

---

## 🔗 Endpoints da API

### Tipo de Serviço
```text
GET    /tipos-servico
GET    /tipos-servico/{id}
GET    /tipos-servico/buscar/{nome}
POST   /tipos-servico
PUT    /tipos-servico/{id}
DELETE /tipos-servico/{id}

### Equipamentos
GET    /equipamentos
GET    /equipamentos/{id}
GET    /equipamentos/buscar/{nome}
POST   /equipamentos
PUT    /equipamentos/{id}
DELETE /equipamentos/{id}

### Técnicos
GET    /tecnicos
GET    /tecnicos/{id}
GET    /tecnicos/buscar/{nome}
GET    /tecnicos/matricula/{matricula}
POST   /tecnicos
PUT    /tecnicos/{id}
DELETE /tecnicos/{id}

### Ordens de Serviço
GET    /ordens-servico
GET    /ordens-servico/{id}
GET    /ordens-servico/numero/{numeroOs}
GET    /ordens-servico/local/{local}
POST   /ordens-servico
PUT    /ordens-servico/{id}
DELETE /ordens-servico/{id}


### Ordem x Técnico
GET    /ordens-tecnicos
GET    /ordens-tecnicos/{id}
GET    /ordens-tecnicos/ordem/{idOrdemServico}
GET    /ordens-tecnicos/tecnico/{idTecnico}
POST   /ordens-tecnicos
PUT    /ordens-tecnicos/{id}
DELETE /ordens-tecnicos/{id}



## 📁 Estrutura do Projeto Back-end

```text
src/
└── main/
    ├── java/
    │   └── com/senai/manutencao/
    │       ├── controller/
    │       │   ├── EquipamentoController.java
    │       │   ├── OrdemServicoController.java
    │       │   ├── OrdemTecnicoController.java
    │       │   ├── TecnicoController.java
    │       │   └── TipoServicoController.java
    │       │
    │       ├── model/
    │       │   ├── Equipamento.java
    │       │   ├── OrdemServico.java
    │       │   ├── OrdemTecnico.java
    │       │   ├── Tecnico.java
    │       │   └── TipoServico.java
    │       │
    │       ├── repository/
    │       │   ├── EquipamentoRepository.java
    │       │   ├── OrdemServicoRepository.java
    │       │   ├── OrdemTecnicoRepository.java
    │       │   ├── TecnicoRepository.java
    │       │   └── TipoServicoRepository.java
    │       │
    │       └── ManutencaoApplication.java
    │
    └── resources/
        └── application.properties
