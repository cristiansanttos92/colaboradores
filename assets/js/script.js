document.addEventListener('DOMContentLoaded', () => {
    const apiUrl = 'api/colaboradores.php';
    const listContainer = document.getElementById('colaboradores-container');
    const modal = document.getElementById('modal-colaborador');
    const form = document.getElementById('form-colaborador');
    const btnAdicionar = document.getElementById('btn-adicionar');
    const closeBtn = document.querySelector('.close');
    const btnCancel = document.querySelector('.close-modal');
    const inputPesquisa = document.getElementById('input-pesquisa');
    const filtroSetor = document.getElementById('filtro-setor');
    const btnList = document.getElementById('btn-list');
    const btnGrid = document.getElementById('btn-grid');
    const listaWrapper = document.getElementById('lista-colaboradores');

    // Estado da aplicação
    let viewMode = 'list'; // 'list' or 'grid'

    // Carregar dados iniciais
    fetchColaboradores();

    // Event Listeners
    btnAdicionar.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    form.addEventListener('submit', handleFormSubmit);

    inputPesquisa.addEventListener('input', debounce(() => fetchColaboradores(), 300));
    filtroSetor.addEventListener('change', () => fetchColaboradores());

    btnList.addEventListener('click', () => setView('list'));
    btnGrid.addEventListener('click', () => setView('grid'));

    // Funções
    function setView(mode) {
        viewMode = mode;
        if (mode === 'list') {
            listaWrapper.classList.remove('modo-grid');
            listaWrapper.classList.add('modo-lista');
            btnList.classList.add('active');
            btnGrid.classList.remove('active');
        } else {
            listaWrapper.classList.remove('modo-lista');
            listaWrapper.classList.add('modo-grid');
            btnGrid.classList.add('active');
            btnList.classList.remove('active');
        }
    }

    async function fetchColaboradores() {
        const search = inputPesquisa.value;
        const setor = filtroSetor.value;
        let url = `${apiUrl}?t=${new Date().getTime()}`; // Avoid cache
        if (search) url += `&search=${encodeURIComponent(search)}`;
        if (setor) url += `&setor=${encodeURIComponent(setor)}`;

        try {
            const response = await fetch(url);
            const data = await response.json();
            renderColaboradores(data);
        } catch (error) {
            console.error('Erro ao buscar dados:', error);
            listContainer.innerHTML = '<p style="padding: 20px; text-align: center; color: red;">Erro ao carregar colaboradores. Verifique a conexão com o banco de dados.</p>';
        }
    }

    function renderColaboradores(colaboradores) {
        listContainer.innerHTML = '';
        if (!colaboradores || colaboradores.length === 0) {
            listContainer.innerHTML = '<p style="padding: 20px; text-align: center;">Nenhum colaborador encontrado.</p>';
            return;
        }

        colaboradores.forEach(col => {
            const item = document.createElement('div');
            item.className = 'colaborador-item';
            
            const statusClass = `status-${col.status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`;
            
            item.innerHTML = `
                <div><strong>${col.nome}</strong></div>
                <div>${col.matricula}</div>
                <div>${col.setor}</div>
                <div><span class="status-badge ${statusClass}">${col.status}</span></div>
                <div class="col-actions">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${col.id}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${col.id}"><i class="fas fa-trash"></i></button>
                </div>
            `;
            listContainer.appendChild(item);
        });

        // Attach event listeners to new buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const col = colaboradores.find(c => c.id == id);
                openModal(col);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                confirmDelete(id);
            });
        });
    }

    function openModal(colaborador = null) {
        modal.style.display = 'flex';
        // Pequeno delay para permitir que o navegador renderize o display:flex antes da opacidade
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);

        if (colaborador) {
            document.getElementById('modal-titulo').innerText = 'Editar Colaborador';
            document.getElementById('colaborador-id').value = colaborador.id;
            document.getElementById('nome').value = colaborador.nome;
            document.getElementById('matricula').value = colaborador.matricula;
            document.getElementById('setor').value = colaborador.setor;
            document.getElementById('status').value = colaborador.status;
        } else {
            document.getElementById('modal-titulo').innerText = 'Adicionar Colaborador';
            form.reset();
            document.getElementById('colaborador-id').value = '';
        }
    }

    function closeModal() {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300); // Tempo igual ao da transição CSS
    }

    async function handleFormSubmit(e) {
        e.preventDefault();
        const id = document.getElementById('colaborador-id').value;
        const data = {
            nome: document.getElementById('nome').value,
            matricula: document.getElementById('matricula').value,
            setor: document.getElementById('setor').value,
            status: document.getElementById('status').value
        };

        const method = id ? 'PUT' : 'POST';
        if (id) data.id = id;

        try {
            const response = await fetch(apiUrl, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            if (response.ok) {
                closeModal();
                fetchColaboradores();
            } else {
                alert('Erro: ' + (result.message || 'Erro desconhecido'));
            }
        } catch (error) {
            console.error('Erro ao salvar:', error);
            alert('Erro ao salvar dados.');
        }
    }

    async function confirmDelete(id) {
        if (confirm('Tem certeza que deseja excluir este colaborador?')) {
            try {
                const response = await fetch(apiUrl, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: id })
                });
                
                if (response.ok) {
                    fetchColaboradores();
                } else {
                    alert('Erro ao excluir.');
                }
            } catch (error) {
                console.error('Erro ao excluir:', error);
            }
        }
    }

    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }
});
