from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
from config import Config

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

client = MongoClient(app.config['MONGO_URI'])
db = client.get_database()
tasks_collection = db.tasks

@app.route('/tasks', methods=['GET'])
def get_tasks():
    tasks = []
    for task in tasks_collection.find():
        tasks.append({
            'id': str(task['_id']),
            'title': task.get('title'),
            'description': task.get('description'),
            'completed': task.get('completed', False)
        })
    return jsonify(tasks), 200

@app.route('/tasks', methods=['POST'])
def create_task():
    data = request.json
    if not data or not 'title' in data:
        return jsonify({'error': 'Title is required'}), 400
    
    new_task = {
        'title': data['title'],
        'description': data.get('description', ''),
        'completed': False
    }
    result = tasks_collection.insert_one(new_task)
    new_task['id'] = str(result.inserted_id)
    del new_task['_id']
    return jsonify(new_task), 201

@app.route('/tasks/<id>', methods=['PUT'])
def update_task(id):
    data = request.json
    try:
        object_id = ObjectId(id)
    except:
        return jsonify({'error': 'Invalid ID'}), 400

    update_data = {}
    if 'title' in data:
        update_data['title'] = data['title']
    if 'description' in data:
        update_data['description'] = data['description']
    if 'completed' in data:
        update_data['completed'] = data['completed']
    
    if not update_data:
        return jsonify({'message': 'No data to update'}), 200

    result = tasks_collection.update_one({'_id': object_id}, {'$set': update_data})
    
    if result.matched_count == 0:
        return jsonify({'error': 'Task not found'}), 404
        
    return jsonify({'message': 'Task updated successfully'}), 200

@app.route('/tasks/<id>', methods=['DELETE'])
def delete_task(id):
    try:
        object_id = ObjectId(id)
    except:
        return jsonify({'error': 'Invalid ID'}), 400
        
    result = tasks_collection.delete_one({'_id': object_id})
    
    if result.deleted_count == 0:
        return jsonify({'error': 'Task not found'}), 404
        
    return jsonify({'message': 'Task deleted successfully'}), 200

if __name__ == '__main__':
    app.run(debug=True)
