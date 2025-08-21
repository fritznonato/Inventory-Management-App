from flask import Flask, jsonify, render_template, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
# Configure the SQLAlchemy to use a SQLite database file name 'inventory.db'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///inventory.db'
db = SQLAlchemy(app)

# Define your database model (Product table)
class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    description = db.Column(db.String(200))
    
    def __repr__(self):
        return f'<Product {self.name}>'

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add_product', methods=['POST'])
def add_product():
    data = request.get_json()
    name = data.get('name')
    quantity = data.get('quantity')
    description = data.get('description')

    # Ensure that name and quantity are provided
    if not name or not quantity:
        return jsonify({'error': 'Name and quantity are required'}), 400
    
    # Check if a product with the same name already exists
    existing_product = Product.query.filter_by(name=name).first()
    if existing_product:
        return jsonify({'error':f'Product with name {name} already exists'}), 409
    
    # Create a new product instance
    new_product = Product(name=name, quantity=quantity, description=description)
    
    #Add the new product to the database session
    db.session.add(new_product)
    
    # Commit the session to save the changes to the database
    db.session.commit()
    
    return jsonify({'message': 'Product added succesfully'}), 201

@app.route('/products')
def get_products():
    # Query the database to get all products
    products = Product.query.all()
    
    #Prepare a list to hold the product data
    product_list = []
    for product in products:
        product_data = {
            'id': product.id,
            'name': product.name,
            'quantity': product.quantity,
            'description': product.description
        }
        product_list.append(product_data)
    
    # Return the list of products as a JSON response
    return jsonify(product_list)

@app.route('/delete_product/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    # Find the product by its ID
    product = Product.query.get_or_404(product_id)

    # Delete the product form the database
    db.session.delete(product)
    db.session.commit()

    return jsonify({'message': 'Product deleted successfully!'}), 200

@app.route('/update_product/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json()

    # Check if the name or quantity is provided
    name = data.get('name')
    quantity = data.get('quantity')
    description = data.get('description')

    if name:
        product.name = name
    if quantity:
        product.quantity = quantity
    if description:
        product.description = description
    
    db.session.commit()
    return jsonify({'message': 'Product updated successfully!'}), 200
if __name__ == '__main__':
    # Create the database tables if they don't exist
    with app.app_context():
        db.create_all()
    app.run(debug=True)
