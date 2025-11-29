const API_URL = '/api/customers';
const form = document.getElementById('customer-form');
const listBody = document.getElementById('customer-list');
const cancelBtn = document.getElementById('cancel-btn');
let isEditing = false;

// بارگذاری اولیه
fetchCustomers();

// تابع دریافت اطلاعات (تغییر یافته)
async function fetchCustomers(query = '') {
    // اگر جستجو داریم، متن لودینگ را عوض کن
    const loadingText = query ? 'در حال جستجو...' : 'در حال بارگذاری...';
    listBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">${loadingText}</td></tr>`;
    
    try {
        // اگر query پر باشد، به آدرس اضافه می‌شود (?q=Ali)
        const url = query ? `${API_URL}?q=${encodeURIComponent(query)}` : API_URL;
        
        const res = await fetch(url);
        const customers = await res.json();
        renderList(customers);
    } catch (error) {
        listBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:red;">خطا در دریافت اطلاعات</td></tr>';
    }
}

function renderList(customers) {
    listBody.innerHTML = '';
    if (customers.length === 0) {
        listBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">مشتری یافت نشد</td></tr>';
        return;
    }
    customers.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.name} ${c.surname}</td>
            <td>${c.national_code || '-'}</td>
            <td>${c.mobile || '-'}</td>
            <td>${c.address || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editCustomer(${c.id}, '${c.name}', '${c.surname}', '${c.national_code || ''}', '${c.mobile || ''}', '${c.address || ''}')">ویرایش</button>
                <button class="btn-danger" onclick="deleteCustomer(${c.id})">حذف</button>
            </td>
        `;
        listBody.appendChild(tr);
    });
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById('name').value,
        surname: document.getElementById('surname').value,
        national_code: document.getElementById('national_code').value,
        mobile: document.getElementById('mobile').value,
        address: document.getElementById('address').value
    };

    const id = document.getElementById('customer-id').value;
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `${API_URL}/${id}` : API_URL;

    // تغییر متن دکمه برای نمایش وضعیت
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.innerText = 'در حال انجام...';
    submitBtn.disabled = true;

    await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    resetForm();
    fetchCustomers();
    submitBtn.disabled = false;
});

async function deleteCustomer(id) {
    if(!confirm('آیا از حذف این مشتری مطمئن هستید؟')) return;
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchCustomers();
}

window.editCustomer = (id, name, surname, nationalCode, mobile, address) => {
    document.getElementById('customer-id').value = id;
    document.getElementById('name').value = name;
    document.getElementById('surname').value = surname;
    document.getElementById('national_code').value = nationalCode;
    document.getElementById('mobile').value = mobile;
    document.getElementById('address').value = address;
    
    document.getElementById('form-title').innerText = 'ویرایش مشتری';
    document.getElementById('submit-btn').innerText = 'بروزرسانی';
    cancelBtn.style.display = 'inline-block';
    isEditing = true;
    window.scrollTo(0,0);
};

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    form.reset();
    document.getElementById('customer-id').value = '';
    document.getElementById('form-title').innerText = 'افزودن مشتری جدید';
    document.getElementById('submit-btn').innerText = 'ذخیره';
    cancelBtn.style.display = 'none';
    isEditing = false;
};
// مدیریت جستجو با تاخیر (Debounce)
const searchBox = document.getElementById('search-box');
let searchTimeout;

searchBox.addEventListener('input', (e) => {
    const value = e.target.value;
    
    // اگر تایمر قبلی هست، پاکش کن (یعنی کاربر هنوز داره تایپ می‌کنه)
    clearTimeout(searchTimeout);
    
    // یک تایمر جدید تنظیم کن برای 500 میلی‌ثانیه بعد
    searchTimeout = setTimeout(() => {
        fetchCustomers(value);
    }, 500);
});