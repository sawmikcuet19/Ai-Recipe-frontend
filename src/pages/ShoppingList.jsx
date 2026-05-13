import { useState, useEffect } from 'react';
import { 
    Plus, Search, Trash2, CheckCircle2, Circle, 
    ShoppingCart, Filter, MoreVertical, Loader2, X, Check, ChefHat
} from 'lucide-react';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import api from '../services/api';

const CATEGORIES = ['Vegetables', 'Fruits', 'Dairy', 'Meat', 'Grains', 'Pantry', 'Other'];

const ShoppingList = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newItem, setNewItem] = useState({ ingredient_name: '', quantity: '', unit: '', category: 'Other' });

    useEffect(() => {
        fetchShoppingList();
    }, []);

    const fetchShoppingList = async () => {
        try {
            setLoading(true);
            const response = await api.get('/shopping-list');
            if (response.data.success) {
                setItems(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load shopping list');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleChecked = async (id) => {
        const item = items.find(i => i.id === id);
        try {
            const response = await api.put(`/shopping-list/${id}`, {
                is_checked: !item.is_checked
            });
            if (response.data.success) {
                setItems(items.map(i => i.id === id ? response.data.data : i));
            }
        } catch (error) {
            toast.error('Failed to update item');
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!newItem.ingredient_name.trim()) return;

        try {
            const response = await api.post('/shopping-list', {
                ...newItem,
                quantity: parseFloat(newItem.quantity) || 1
            });
            if (response.data.success) {
                setItems([response.data.data, ...items]);
                setNewItem({ ingredient_name: '', quantity: '', unit: '', category: 'Other' });
                setShowAddModal(false);
                toast.success('Item added');
            }
        } catch (error) {
            toast.error('Failed to add item');
        }
    };

    const handleDeleteItem = async (id) => {
        try {
            const response = await api.delete(`/shopping-list/${id}`);
            if (response.data.success) {
                setItems(items.filter(i => i.id !== id));
                toast.success('Item removed');
            }
        } catch (error) {
            toast.error('Failed to remove item');
        }
    };

    const handleClearChecked = async () => {
        if (!confirm('Remove all checked items?')) return;
        try {
            const response = await api.delete('/shopping-list/checked');
            if (response.data.success) {
                setItems(items.filter(i => !i.is_checked));
                toast.success('Checked items cleared');
            }
        } catch (error) {
            toast.error('Failed to clear items');
        }
    };

    const handleAddToPantry = async () => {
        const checkedItems = items.filter(item => item.is_checked);
        if (checkedItems.length === 0) {
            toast.error('No items checked');
            return;
        }

        if (!confirm(`Add ${checkedItems.length} items to your pantry?`)) return;

        try {
            // Add items to pantry
            await Promise.all(checkedItems.map(item => 
                api.post('/pantry', {
                    name: item.ingredient_name,
                    quantity: item.quantity,
                    unit: item.unit,
                    category: item.category
                })
            ));

            // Clear checked items from shopping list
            await api.delete('/shopping-list/checked');
            setItems(items.filter(i => !i.is_checked));
            toast.success('Items added to pantry!');
        } catch (error) {
            toast.error('Failed to move items to pantry');
        }
    };

    const groupedItems = items.reduce((acc, item) => {
        const category = item.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(item);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Shopping List</h1>
                        <p className="text-gray-600 mt-1">Manage your grocery items</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleAddToPantry}
                            className="flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-4 py-2 rounded-lg font-medium transition-colors border border-emerald-200"
                        >
                            <Plus className="w-4 h-4" />
                            Add to Pantry
                        </button>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Add Item
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-200">
                        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                        <p className="text-gray-500">Loading your shopping list...</p>
                    </div>
                ) : items.length > 0 ? (
                    <div className="flex flex-col gap-6">
                        {Object.entries(groupedItems).map(([category, categoryItems]) => (
                            <div key={category} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                                <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">{category}</h3>
                                    <span className="text-xs font-medium text-gray-400">{categoryItems.length} items</span>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {categoryItems.map(item => (
                                        <div key={item.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors group">
                                            <button 
                                                onClick={() => handleToggleChecked(item.id)}
                                                className={`flex-shrink-0 transition-colors ${item.is_checked ? 'text-emerald-500' : 'text-gray-300'}`}
                                            >
                                                {item.is_checked ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                                            </button>
                                            <div className="flex-1">
                                                <p className={`text-sm font-medium ${item.is_checked ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                                    {item.ingredient_name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {item.quantity} {item.unit}
                                                </p>
                                            </div>
                                            <button 
                                                onClick={() => handleDeleteItem(item.id)}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-600 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <div className="flex justify-center mt-4">
                            <button 
                                onClick={handleClearChecked}
                                className="text-sm font-medium text-gray-500 hover:text-red-600 transition-colors"
                            >
                                Clear all checked items
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
                        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ShoppingCart className="w-8 h-8 text-emerald-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">Your list is empty</h3>
                        <p className="text-gray-500 mt-1 mb-6">Start adding items for your next grocery run</p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                        >
                            Add Your First Item
                        </button>
                    </div>
                )}
            </div>

            {/* Add Item Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-emerald-50">
                            <h3 className="text-lg font-bold text-gray-900">Add Item</h3>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-emerald-100 rounded-full transition-colors">
                                <X className="w-5 h-5 text-emerald-600" />
                            </button>
                        </div>

                        <form onSubmit={handleAddItem} className="p-6 flex flex-col gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Item Name</label>
                                <input
                                    autoFocus
                                    required
                                    type="text"
                                    value={newItem.ingredient_name}
                                    onChange={(e) => setNewItem({ ...newItem, ingredient_name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="e.g. Milk"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quantity</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.1"
                                        value={newItem.quantity}
                                        onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="1"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Unit</label>
                                    <input
                                        required
                                        type="text"
                                        value={newItem.unit}
                                        onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="ltr"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
                                <select
                                    value={newItem.category}
                                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    {CATEGORIES.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-bold transition-colors"
                            >
                                Add to List
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShoppingList;
