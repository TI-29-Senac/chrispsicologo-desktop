// src/models/ApiService.js

const BASE_URL = 'https://techlaj.faustinopsy.com/backend'; 

export class ApiService {
    
    // Método central para fazer as requisições
    async _request(endpoint, method = 'GET', body = null) {
        try {
            const options = { method };

            // CORREÇÃO: Só adiciona o header JSON se tiver dados para enviar (POST/PUT)
            // Isso evita o bloqueio de CORS nas listagens (GET)
            if (body) {
                options.headers = { 'Content-Type': 'application/json' };
                options.body = JSON.stringify(body);
            }

            const response = await fetch(`${BASE_URL}${endpoint}`, options);
            const json = await response.json();
            return json;
        } catch (error) {
            console.error(`Erro na requisição para ${endpoint}:`, error);
            return { success: false, error: 'Erro de conexão com o servidor.' };
        }
    }

    // --- LISTAGENS (GET) ---
    // Agora usam o _request, mas sem o header que causava o erro
    
    async getUsuarios() {
        const res = await this._request('/api/desktop/usuarios');
        return res.success ? res.data : [];
    }

    async getAgendamentos() {
        const res = await this._request('/api/desktop/agendamentos');
        return res.success ? res.data : [];
    }

    async getPagamentos() {
        const res = await this._request('/api/desktop/pagamentos');
        return res.success ? res.data : [];
    }

    // --- AÇÕES DE USUÁRIOS (CRUD) ---
    
    async criarUsuario(dados) {
        const payload = {
            nome_usuario: dados.nome_usuario || dados.nome,
            email_usuario: dados.email_usuario || dados.email,
            senha_usuario: dados.senha_usuario || dados.senha || '123456',
            cpf: dados.cpf || '',
            tipo_usuario: dados.tipo_usuario || 'cliente'
        };
        return await this._request('/api/desktop/usuarios/criar', 'POST', payload);
    }

    async editarUsuario(id, dados) {
        return await this._request(`/api/desktop/usuarios/editar/${id}`, 'PUT', dados);
    }

    async deletarUsuario(id) {
        return await this._request(`/api/desktop/usuarios/excluir/${id}`, 'DELETE');
    }

    // --- AÇÕES DE AGENDAMENTOS (CRUD) ---
    
    async criarAgendamento(dados) {
        return await this._request('/api/desktop/agendamentos/criar', 'POST', dados); // Manter POST para criação
    }

    async deletarAgendamento(id) {
        return await this._request(`/api/desktop/agendamentos/excluir/${id}`, 'DELETE');
    }

    // --- AÇÕES DE PAGAMENTOS (CRUD) ---
    
    async deletarPagamento(id) {
        return await this._request(`/api/desktop/pagamentos/excluir/${id}`, 'DELETE');
    }
}