/* Owner-only setup for the same server-backed practice ledger used by the admin panel. */
async function renderPracticeLauncher() {
    if (!accountInfo?.owner)
        return;
    let host = document.getElementById('practiceLauncher');
    if (!host) {
        host = document.createElement('section');
        host.id = 'practiceLauncher';
        host.className = 'practice-launcher';
        document.querySelector('main').prepend(host);
    }
    host.innerHTML = '<p>საცდელი თანამშრომლები და სალაროები იტვირთება…</p>';
    await liveApi('control/training-start', { training: true });
    const catalog = await liveApi('control/training-catalog?training=1');
    const params = new URLSearchParams(location.search), branchId = params.get('branch') || catalog.branches[0]?.id || '';
    host.innerHTML = `<div class="practice-heading"><div><span class="practice-label">საცდელი რეჟიმი</span><h2>აირჩიეთ, ვისით და სად გამოცდით</h2><p>გაიარეთ თანამშრომლის სრული პროცესი და შედეგი ნახეთ ადმინის პანელში.</p></div><a class="link" href="admin.html?practice=1">საცდელი ადმინის პანელი ↗</a></div><form id="practiceChoose"><div class="practice-fields"><label>სალარო<select id="practiceBranch" name="branch" required><option value="">აირჩიეთ სალარო</option>${catalog.branches.map(b => `<option value="${esc(b.id)}" ${b.id === branchId ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label><label>თანამშრომელი<select id="practicePerson" name="employee" required></select></label><button class="primary" id="practiceStart">${explicitPractice && params.get('employee') ? 'არჩეული თანამშრომლით გაგრძელება' : 'ტესტის დაწყება'} →</button></div><p id="practiceHolder" class="practice-hint" role="status"></p></form><div class="practice-adds"><details id="practiceAddEmployee"><summary>＋ მომხმარებლის დამატება</summary><form id="practicePersonForm"><label>სახელი და გვარი<input name="name" minlength="2" maxlength="100" autocomplete="off" required placeholder="მაგ. ნინო მაისურაძე"></label><label>სალარო<select name="branchId" required>${catalog.branches.map(b => `<option value="${esc(b.id)}" ${b.id === branchId ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label><button class="secondary" ${catalog.branches.length ? '' : 'disabled'}>თანამშრომლის დამატება</button><p class="practice-error" role="status"></p></form></details><details id="practiceAddBranch"><summary>＋ სალაროს დამატება</summary><form id="practiceBranchForm"><label>სალაროს / ობიექტის სახელი<input name="name" minlength="2" maxlength="160" autocomplete="off" required placeholder="მაგ. გორკის სალარო"></label><button class="secondary">სალაროს დამატება</button><p class="practice-error" role="status"></p></form></details></div><p class="practice-hint">ეს არის საცდელი თანამშრომლები და სალაროები. ყველა ნაბიჯი ინახება საცდელ ისტორიაში.</p>`;
    /* მომხმარებლის მოთხოვნით ამომრჩევი აღარ ჩანს: თანამშრომელი თუ არჩეული არ არის, პირველი საცდელი თანამშრომლით იხსნება. */
    host.hidden = true;
    if (explicitPractice && !(params.get('employee') && params.get('branch'))) {
        const first = catalog.employees.find(e => e.status === 'active' && (!branchId || e.branch_id === branchId)) || catalog.employees.find(e => e.status === 'active');
        if (first) { location.replace('employee.html?' + new URLSearchParams({ practice: '1', branch: first.branch_id, employee: first.id })); return; }
        host.hidden = false;
    }
    if (explicitPractice && params.get('employee') && params.get('branch')) {
        const selected = catalog.employees.find(e => e.id === params.get('employee')), selectedBranch = catalog.branches.find(b => b.id === params.get('branch'));
        host.innerHTML = `<details class="practice-switch"><summary><span>საცდელი სმენა · ${esc(selected?.name || 'თანამშრომელი')}<small>${esc(selectedBranch?.name || 'სალარო')}</small></span><strong>შეცვლა / დამატება ▾</strong></summary>${host.innerHTML}</details>`;
    }
    const branch = host.querySelector('#practiceBranch'), person = host.querySelector('#practicePerson'), start = host.querySelector('#practiceStart');
    const drawPeople = (selected = params.get('employee')) => {
        const people = catalog.employees.filter(e => e.branch_id === branch.value && e.status === 'active');
        person.innerHTML = '<option value="">აირჩიეთ თანამშრომელი</option>' + people.map(e => `<option value="${esc(e.id)}" ${e.id === selected ? 'selected' : ''}>${esc(e.name)}</option>`).join('');
        start.disabled = !people.length;
        const holder = catalog.holders.find(h => h.branchId === branch.value);
        host.querySelector('#practiceHolder').textContent = holder ? 'ამ სალაროში სმენა გახსნილი აქვს: ' + holder.employeeName + '. ჯერ ამ თანამშრომლით დაასრულეთ გადაბარება.' : people.length ? 'აირჩიეთ თანამშრომელი და დაიწყეთ ტესტი.' : 'ამ სალაროს თანამშრომელი ჯერ არ ჰყავს — დაამატეთ ქვემოთ.';
    };
    branch.onchange = () => { drawPeople(''); host.querySelector('#practicePersonForm [name="branchId"]').value = branch.value; };
    drawPeople();
    host.querySelector('#practiceChoose').onsubmit = e => { e.preventDefault(); if (!person.value || !branch.value)
        return; location.assign('employee.html?' + new URLSearchParams({ practice: '1', branch: branch.value, employee: person.value })); };
    const bind = (formId, path, after) => { const form = host.querySelector('#' + formId); let requestId = crypto.randomUUID(); form.onsubmit = async (e) => { e.preventDefault(); const button = form.querySelector('button'), message = form.querySelector('.practice-error'); button.disabled = true; message.textContent = 'ინახება…'; try {
        const result = await liveApi(path, { ...Object.fromEntries(new FormData(form)), training: true, requestId });
        requestId = crypto.randomUUID();
        await after(result);
        message.textContent = 'დამატებულია';
        form.querySelector('input').value = '';
    }
    catch (err) {
        message.textContent = err.message;
    }
    finally {
        button.disabled = false;
    } }; };
    bind('practicePersonForm', 'control/training-staff', async (employee) => { catalog.employees.push(employee); branch.value = employee.branch_id; drawPeople(employee.id); host.querySelector('#practiceAddEmployee').open = false; toast('თანამშრომელი დაემატა — შეგიძლიათ დაიწყოთ ტესტი'); });
    bind('practiceBranchForm', 'control/branch', async (added) => { catalog.branches.push(added); for (const select of [branch, host.querySelector('#practicePersonForm [name="branchId"]')]) {
        select.add(new Option(added.name, added.id));
        select.value = added.id;
    } drawPeople(''); host.querySelector('#practiceAddBranch').open = false; host.querySelector('#practiceAddEmployee').open = true; toast('სალარო დაემატა — ახლა დაამატეთ თანამშრომელი'); });
}
