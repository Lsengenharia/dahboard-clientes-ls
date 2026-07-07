const colors = ['#2291F2', '#3DADF2', '#41C0F2', '#8DE8F2', '#0D0D0D'];

function init() {
    if (typeof dashboardData === 'undefined') {
        console.error("Dados não encontrados.");
        return;
    }

    const data = dashboardData;
    const allClientes = data.clientes;

    // Atualizar Cards
    document.getElementById('total-clientes').textContent = data.total_clientes;
    document.getElementById('clientes-ativos').textContent = data.status.Ativo || 0;
    
    const cidadesReais = Object.keys(data.cidades).filter(c => c !== 'selecione' && c !== 'N/A').length;
    document.getElementById('total-cidades').textContent = cidadesReais;
    
    document.getElementById('clientes-count').textContent = `${allClientes.length} registros`;

    // Renderizar Tabela
    renderTable(allClientes);

    // Iniciar Gráficos
    initCharts(data);

    // Busca
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase().trim();
        const filtered = allClientes.filter(c => 
            (c.Nome || "").toLowerCase().includes(term) || 
            (c['Cidade de cobrança'] || "").toLowerCase().includes(term) ||
            (c['Usuário Auvo responsável'] || "").toLowerCase().includes(term)
        );
        renderTable(filtered);
        document.getElementById('clientes-count').textContent = `${filtered.length} registros`;
    });

    // Navegação Ativa (ScrollSpy manual)
    setupScrollSpy();
}

function renderTable(clientes) {
    const tableBody = document.getElementById('clientes-table-body');
    if (clientes.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center py-5 text-muted">Nenhum cliente encontrado.</td></tr>';
        return;
    }

    tableBody.innerHTML = clientes.map(c => `
        <tr>
            <td class="fw-bold">${c.Nome}</td>
            <td><span class="status-badge ${c.Status === 'Ativo' ? 'status-ativo' : 'status-inativo'}">${c.Status}</span></td>
            <td>${c['Cidade de cobrança']}</td>
            <td><small class="text-muted">${c['Usuário Auvo responsável']}</small></td>
        </tr>
    `).join('');
}

function initCharts(data) {
    // Cadastro Mensal
    new Chart(document.getElementById('cadastroChart'), {
        type: 'line',
        data: {
            labels: Object.keys(data.cadastro_mensal),
            datasets: [{
                label: 'Cadastros',
                data: Object.values(data.cadastro_mensal),
                borderColor: colors[0],
                backgroundColor: colors[0] + '22',
                fill: true,
                tension: 0.4,
                pointRadius: 2
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });

    // Grupos
    new Chart(document.getElementById('gruposChart'), {
        type: 'bar',
        data: {
            labels: Object.keys(data.grupos),
            datasets: [{
                data: Object.values(data.grupos),
                backgroundColor: colors,
                borderRadius: 4
            }]
        },
        options: { 
            indexAxis: 'y', 
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });

    // Cidades
    const cidadesLabels = Object.keys(data.cidades).filter(c => c !== 'selecione');
    const cidadesValues = cidadesLabels.map(l => data.cidades[l]);

    new Chart(document.getElementById('cidadesChart'), {
        type: 'doughnut',
        data: {
            labels: cidadesLabels,
            datasets: [{
                data: cidadesValues,
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: { 
            responsive: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

function setupScrollSpy() {
    const navLinks = document.querySelectorAll('.list-group-item');
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
        let current = "";
        sections.forEach(section => {
            if (pageYOffset >= section.offsetTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active-nav');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active-nav');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', init);
