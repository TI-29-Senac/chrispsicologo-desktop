// src/controllers/DashboardController.js
import { ApiService } from '../Models/ApiService.js';

export class DashboardController {
    constructor() {
        this.api = new ApiService();
        this.modal = document.getElementById('modal-form');
        this.modalFields = document.getElementById('modal-campos');
        this.modalTitle = document.getElementById('modal-titulo');
        
        this.state = { action: null, type: null, id: null }; // Estado atual do modal

        this.initListeners();
    }

    initListeners() {
        // Menu
        ['home', 'agendamentos', 'pagamentos', 'usuarios'].forEach(id => {
            document.getElementById(`link-${id}`)?.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection(id);
            });
        });

        document.getElementById('btn-novo-usuario')?.addEventListener('click', () => this.abrirModalUsuario());
        document.getElementById('btn-novo-agendamento')?.addEventListener('click', () => this.abrirModalAgendamento());

        document.getElementById('btn-fechar-modal')?.addEventListener('click', () => this.fecharModal());
        document.getElementById('form-dinamico')?.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }

    async switchSection(sectionId) {
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.content-section').forEach(el => el.classList.remove('visible'));
        
        document.getElementById(`link-${sectionId}`)?.classList.add('active');
        document.getElementById(`section-${sectionId}`)?.classList.add('visible');

        if (sectionId === 'usuarios') await this.carregarUsuarios();
        if (sectionId === 'agendamentos') await this.carregarAgendamentos();
        if (sectionId === 'pagamentos') await this.carregarPagamentos();
    }

    // --- CARREGAR DADOS ---

    // FUNÇÃO carregarUsuarios
    async carregarUsuarios() {
        const tbody = document.getElementById('tabela-usuarios-body');
        if(!tbody) return;
        
        tbody.innerHTML = '<tr><td colspan="5">Carregando...</td></tr>';
        const dados = await this.api.getUsuarios();

        tbody.innerHTML = '';
        if (!dados || dados.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">Nenhum registro.</td></tr>';
            return;
        }

        dados.forEach(u => {
            let statusClass = 'badge-pendente';
            if (u.status_usuario === 'ativo') statusClass = 'badge-confirmado'; 
            if (u.status_usuario === 'inativo') statusClass = 'badge-cancelado'; 

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.nome_usuario}</td>
                <td>${u.email_usuario}</td>
                <td>${u.tipo_usuario}</td>
                <td><span class="badge ${statusClass}">${u.status_usuario}</span></td>
                <td>
                    <button class="btn-icon btn-edit">✎</button>
                    <button class="btn-icon btn-delete">🗑</button>
                </td>
            `;
          
            tr.querySelector('.btn-edit').onclick = () => this.abrirModalUsuario(u);
            tr.querySelector('.btn-delete').onclick = () => this.deletarItem('usuario', u.id_usuario);
            
            tbody.appendChild(tr);
        });
    }

    // FUNÇÃO abrirModalUsuario
    abrirModalUsuario(user = null) {
        this.state = { action: user ? 'edit' : 'create', type: 'usuario', id: user?.id_usuario };
        this.modalTitle.innerText = user ? 'Editar Usuário' : 'Novo Usuário';
    
        let html = `
            <div class="form-group"><label>Nome</label>
                <input type="text" name="nome_usuario" value="${user?.nome_usuario || ''}" required>
            </div>
            <div class="form-group"><label>Email</label>
                <input type="email" name="email_usuario" value="${user?.email_usuario || ''}" required>
            </div>
            <div class="form-group"><label>CPF</label>
                <input type="text" name="cpf_usuario" value="${user?.cpf_usuario || ''}">
            </div>
            <div class="form-group"><label>Tipo</label>
                <select name="tipo_usuario">
                    <option value="cliente" ${user?.tipo_usuario === 'cliente' ? 'selected' : ''}>Cliente</option>
                    <option value="profissional" ${user?.tipo_usuario === 'profissional' ? 'selected' : ''}>Profissional</option>
                    <option value="admin" ${user?.tipo_usuario === 'admin' ? 'selected' : ''}>Admin</option>
                </select>
            </div>
        `;

        if (user) {
            html += `
            <div class="form-group"><label>Status</label>
                <select name="status_usuario">
                    <option value="ativo" ${user?.status_usuario === 'ativo' ? 'selected' : ''}>Ativo</option>
                    <option value="inativo" ${user?.status_usuario === 'inativo' ? 'selected' : ''}>Inativo</option>
                </select>
            </div>
            <div class="form-group"><label>Nova Senha (Opcional)</label>
                <input type="password" name="senha_usuario" placeholder="Deixe em branco para manter">
            </div>
            `;
        } else {
            html += `
            <div class="form-group"><label>Senha</label>
                <input type="password" name="senha_usuario" required>
            </div>
            `;
        }

        this.modalFields.innerHTML = html;
        this.modal.classList.add('open');
    }

    async carregarAgendamentos() {
        const tbody = document.getElementById('tabela-agendamentos-body');
        tbody.innerHTML = '<tr><td colspan="5">Carregando...</td></tr>';
        const dados = await this.api.getAgendamentos();
        tbody.innerHTML = '';

        dados.forEach(a => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${a.data_agendamento}</td>
                <td>${a.nome_paciente || '-'}</td>
                <td>${a.nome_profissional || '-'}</td>
                <td><span class="badge badge-pendente">${a.status_consulta}</span></td>
                <td><button class="btn-icon btn-delete">🗑</button></td>
            `;
            tr.querySelector('.btn-delete').onclick = () => this.deletarItem('agendamento', a.id_agendamento);
            tbody.appendChild(tr);
        });
    }

    async carregarPagamentos() {
        const tbody = document.getElementById('tabela-pagamentos-body');
        tbody.innerHTML = '<tr><td colspan="5">Carregando...</td></tr>';
        const dados = await this.api.getPagamentos();
        tbody.innerHTML = '';

        dados.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.data_pagamento ? new Date(p.data_pagamento).toLocaleDateString('pt-BR') : '-'}</td>
                <td>R$ ${p.valor_consulta}</td>
                <td>${p.tipo_pagamento}</td>
                <td><span class="badge badge-confirmado">Pago</span></td>
                <td><button class="btn-icon btn-delete">🗑</button></td>
            `;
            tr.querySelector('.btn-delete').onclick = () => this.deletarItem('pagamento', p.id_pagamento);
            tbody.appendChild(tr);
        });
    }

    // --- MODAIS (FORMULÁRIOS) ---

    

    async abrirModalAgendamento() {
        const users = await this.api.getUsuarios();
        const clientes = users.filter(u => u.tipo_usuario === 'cliente');
        const profs = users.filter(u => u.tipo_usuario === 'profissional');

        this.state = { action: 'create', type: 'agendamento', id: null };
        this.modalTitle.innerText = 'Novo Agendamento';

        let optionsClientes = clientes.map(c => `<option value="${c.id_usuario}">${c.nome_usuario}</option>`).join('');
        let optionsProfs = profs.map(p => `<option value="${p.id_usuario} /* O ID DO PROFISSIONAL PRECISA SER CORRIGIDO NO BACK SE FOR DIFERENTE DO ID_USUARIO */">${p.nome_usuario}</option>`).join('');

        this.modalFields.innerHTML = `
            <div class="form-group"><label>Paciente</label>
                <select name="id_usuario">${optionsClientes}</select></div>
            <div class="form-group"><label>Profissional</label>
                <select name="id_profissional">${optionsProfs}</select></div>
            <div class="form-group"><label>Data e Hora</label>
                <input type="datetime-local" name="data_agendamento" required></div>
        `;
        this.modal.classList.add('open');
    }

    fecharModal() {
        this.modal.classList.remove('open');
    }

    // --- AÇÕES (SUBMIT E DELETE) ---

    async handleFormSubmit(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target).entries());
        let res;

        if (this.state.type === 'usuario') {
            if (this.state.action === 'create') {
                res = await this.api.criarUsuario(data);
            } else {
                res = await this.api.editarUsuario(this.state.id, data);
            }
        } 
        else if (this.state.type === 'agendamento') {
            res = await this.api.criarAgendamento(data);
        }

        if (res && res.success) {
            alert('Salvo com sucesso!');
            this.fecharModal();
            if(this.state.type === 'usuario') this.carregarUsuarios();
            if(this.state.type === 'agendamento') this.carregarAgendamentos();
        } else {
            alert('Erro: ' + (res?.error || 'Erro desconhecido'));
        }
    }

    async deletarItem(tipo, id) {
        if (!confirm('Tem certeza que deseja excluir?')) return;
        
        let res;
        if (tipo === 'usuario') res = await this.api.deletarUsuario(id);
        if (tipo === 'agendamento') res = await this.api.deletarAgendamento(id);
        if (tipo === 'pagamento') res = await this.api.deletarPagamento(id);

        if (res && res.success) {
            alert('Excluído com sucesso!');
            if (tipo === 'usuario') this.carregarUsuarios();
            if (tipo === 'agendamento') this.carregarAgendamentos();
            if (tipo === 'pagamento') this.carregarPagamentos();
        } else {
            alert('Erro ao excluir: ' + (res?.error || 'Erro desconhecido'));
        }
    }
}