async function getProducts() {
    // Fetch data from the /products endpoint of your backend
    const response = await fetch('http://127.0.0.1:5000/products');
    const products = await response.json();

    // Get the list element from the HTML
    const productList = document.getElementById('product-list');

    // Clear the existing list items
    productList.innerHTML = '';

    //Loop through the products and create a list item for each
    products.forEach(product => {
        const listItem = document.createElement('li');
        listItem.classList.add('box','mb-3', 'is-flex', 'is-justify-content-space-between', 'is-align-items-center');

        const productInfo = document.createElement('div');
        productInfo.textContent = `Name: ${product.name}, Quantity: ${product.quantity}, Description: ${product.description}`;

        listItem.appendChild(productInfo);

        // Create an edit button
        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.onclick = async () => {
            const newName = prompt('Enter new name:', product.name);
            const newQuantity = prompt('Enter new quantity:', product.quantity);
            const newDescription = prompt('Enter new description:', product.description);

            if (newName !== null && newQuantity !== null && newDescription !== null) {
                await fetch(`http://127.0.0.1:5000/update_product/${product.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name: newName, quantity: newQuantity, description: newDescription})
                });
                    getProducts(); // Refresh the product list
            }
        };

        // Create a delete button
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.onclick = async () => {
            // Send a DELETE request to your backend
            const confirmed = confirm('Are you sure you want to delete this product?');
            if (confirmed) {
                await fetch(`http://127.0.0.1:5000/delete_product/${product.id}`, {
                    method: 'DELETE'
                });
                // After deletion, refresh the product list on the page
                getProducts();
            }
        };
        const buttonGroup = document.createElement('div');
        buttonGroup.classList.add('buttons');
        buttonGroup.appendChild(editButton);
        buttonGroup.appendChild(deleteButton);
        
        listItem.appendChild(buttonGroup);
        productList.appendChild(listItem);
    });

    // Add bulma classes in button creation
    editButton.classList.add('button', 'is-small', 'is-info');
    deleteButton.classList.add('button', 'is-small', 'is-danger');
}
const form = document.getElementById('add-product-form');
form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent the page from reloading

    const name = document.getElementById('product-name').value;
    const quantity = document.getElementById('product-quantity').value;
    const description = document.getElementById('product-description').value;
    
    // Sent the data to the backend using a POST request
    const response = await fetch('http://127.0.0.1:5000/add_product', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, quantity, description})
    });

    const data = await response.json();

    if (response.ok) {
        // Clear the form fields
        document.getElementById('product-name').value = '';
        document.getElementById('product-quantity').value = '';
        document.getElementById('product-description').value = '';
        
        // Refresh the product list
        getProducts();
        console.log('Product added successfully');
        showMessage(data.message, 'success');
    } else {
        console.error('Failed to add product');
        showMessage(data.error, 'error');
    }
});

// Create a new function to show messages
function showMessage(message, type) {
    const messageArea = document.getElementById('message-area');
    messageArea.textContent = message;
    messageArea.classList.remove('is-success', 'is-danger');
    meggadeArea.classList.add('notification', 'is-light', type === 'error' ? 'is-danger' : 'is-success');
    messageArea.style.display = 'block';

    // Automaticcally hide the message after a few seconds
    setTimeout(() => {
        messageArea.style.diplay = 'none';
    }, 5000); // Hide after 5 seconds
}

// Call the function when the page loads
getProducts();