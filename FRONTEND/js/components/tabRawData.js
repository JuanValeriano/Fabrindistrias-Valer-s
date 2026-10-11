import { icon } from '../icons.js';

export function renderTabRawData(container, data) {
    const rawData = data.datos_crudos || [];

    if (rawData.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info" style="margin-top: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    ${icon('info', { size: 18, color: '#38bdf8' })}
                    <h4 style="margin: 0;">Sin Registros Disponibles</h4>
                </div>
                <p>No hay eventos registrados en este momento para los filtros seleccionados.</p>
            </div>
        `;
        return;
    }

    const PAGE_SIZE = 20;
    let currentPage = 1;
    const totalPages = Math.ceil(rawData.length / PAGE_SIZE);

    const columns = Object.keys(rawData[0]);

    function getReadableHeader(colName) {
        return colName
            .replace(/_/g, ' ')
            .split(' ')
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
    }

    container.innerHTML = `
        <div class="card" style="margin-top: 1rem;">
            <h3 style="display: flex; align-items: center; gap: 0.5rem;">
                ${icon('table', { size: 20, color: '#818cf8' })}
                <span>Base de Datos de Registros (Datos Filtrados)</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">
                Listado tabular de eventos y transacciones que coinciden con los criterios de filtrado seleccionados.
            </p>
            
            <div class="table-responsive">
                <table id="raw-data-table">
                    <thead>
                        <tr>
                            ${columns.map(col => `<th>${getReadableHeader(col)}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody id="raw-table-body">
                        <!-- Las filas se renderizan por JS -->
                    </tbody>
                </table>
            </div>
            
            <div class="pagination-controls" style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.25rem; flex-wrap: wrap; gap: 1rem;">
                <span class="pagination-info" id="raw-pagination-info" style="font-size: 0.85rem; color: var(--text-muted);">
                    Mostrando 0-0 de 0 registros
                </span>
                <div class="pagination-buttons" style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-secondary" id="btn-prev-page" style="padding: 0.45rem 0.9rem; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.3rem;">
                        ${icon('chevron-left', { size: 14 })}
                        <span>Anterior</span>
                    </button>
                    <button class="btn btn-secondary" id="btn-next-page" style="padding: 0.45rem 0.9rem; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.3rem;">
                        <span>Siguiente</span>
                        ${icon('chevron-right', { size: 14 })}
                    </button>
                </div>
            </div>
        </div>
    `;

    const tbody = container.querySelector('#raw-table-body');
    const pageInfo = container.querySelector('#raw-pagination-info');
    const btnPrev = container.querySelector('#btn-prev-page');
    const btnNext = container.querySelector('#btn-next-page');

    function renderPage() {
        const startIndex = (currentPage - 1) * PAGE_SIZE;
        const endIndex = Math.min(startIndex + PAGE_SIZE, rawData.length);
        const pageData = rawData.slice(startIndex, endIndex);

        tbody.innerHTML = pageData.map(row => {
            return `
                <tr>
                    ${columns.map(col => {
                const val = row[col];
                return `<td>${val !== null && val !== undefined ? val : ''}</td>`;
            }).join('')}
                </tr>
            `;
        }).join('');

        pageInfo.innerText = `Mostrando ${startIndex + 1}-${endIndex} de ${rawData.length} registros (Pág. ${currentPage}/${totalPages})`;

        btnPrev.disabled = currentPage === 1;
        btnNext.disabled = currentPage === totalPages;
    }

    btnPrev.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderPage();
        }
    });

    btnNext.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderPage();
        }
    });

    renderPage();
}
