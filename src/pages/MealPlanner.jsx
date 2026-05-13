import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Calendar, Loader2, ChefHat, X, Clock, Users, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import api from '../services/api';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

const MealPlanner = () => {
    const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
    const [mealPlans, setMealPlans] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [plansRes, recipesRes] = await Promise.all([
                api.get('/meal-plans'),
                api.get('/recipes')
            ]);
            
            if (plansRes.data.success) setMealPlans(plansRes.data.data);
            if (recipesRes.data.success) setRecipes(recipesRes.data.data);
        } catch (error) {
            toast.error('Failed to load meal planner data');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteMeal = async (id) => {
        if (!confirm('Remove this meal from your plan?')) return;
        try {
            const response = await api.delete(`/meal-plans/${id}`);
            if (response.data.success) {
                setMealPlans(mealPlans.filter(plan => plan.id !== id));
                toast.success('Meal removed');
            }
        } catch (error) {
            toast.error('Failed to remove meal');
        }
    };

    const handleAddMeal = async (recipeId) => {
        try {
            const response = await api.post('/meal-plans', {
                recipe_id: recipeId,
                meal_date: format(selectedSlot.date, 'yyyy-MM-dd'),
                meal_type: selectedSlot.mealType
            });

            if (response.data.success) {
                // The backend returns the new meal with recipe_name joined
                setMealPlans([...mealPlans, response.data.data]);
                toast.success('Meal added to plan');
                setShowAddModal(false);
                setSelectedSlot(null);
            }
        } catch (error) {
            toast.error('Failed to add meal');
        }
    };

    const getMealsForDateAndType = (date, type) => {
        return mealPlans.filter(meal => 
            isSameDay(new Date(meal.meal_date), date) && meal.meal_type === type
        );
    };

    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Meal Planner</h1>
                        <p className="text-gray-600 mt-1">Plan your weekly meals and stay organized</p>
                    </div>

                    <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-200">
                        <button
                            onClick={() => setWeekStart(addDays(weekStart, -7))}
                            className="p-2 hover:bg-gray-50 rounded-md transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <div className="px-4 py-1.5 text-sm font-medium text-gray-900 min-w-[200px] text-center">
                            {format(days[0], 'MMM d')} - {format(days[6], 'MMM d, yyyy')}
                        </div>
                        <button
                            onClick={() => setWeekStart(addDays(weekStart, 7))}
                            className="p-2 hover:bg-gray-50 rounded-md transition-colors"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-200">
                        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                        <p className="text-gray-500">Loading your meal plan...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
                        {days.map((day) => (
                            <div key={day.toString()} className="flex flex-col gap-4">
                                <div className={`p-3 rounded-lg text-center ${isSameDay(day, new Date()) ? 'bg-emerald-50 border border-emerald-200' : 'bg-white border border-gray-200'}`}>
                                    <p className={`text-xs font-bold uppercase tracking-wider ${isSameDay(day, new Date()) ? 'text-emerald-600' : 'text-gray-500'}`}>
                                        {format(day, 'EEE')}
                                    </p>
                                    <p className={`text-lg font-bold ${isSameDay(day, new Date()) ? 'text-emerald-900' : 'text-gray-900'}`}>
                                        {format(day, 'd')}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3">
                                    {MEAL_TYPES.map(type => (
                                        <div key={type} className="bg-white rounded-lg border border-gray-200 overflow-hidden group">
                                            <div className="px-3 py-1.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-tight text-gray-400">{type}</span>
                                                <button 
                                                    onClick={() => {
                                                        setSelectedSlot({ date: day, mealType: type });
                                                        setShowAddModal(true);
                                                    }}
                                                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-emerald-50 rounded transition-all"
                                                >
                                                    <Plus className="w-3.5 h-3.5 text-emerald-600" />
                                                </button>
                                            </div>
                                            <div className="p-2 min-h-[60px] flex flex-col gap-2">
                                                {getMealsForDateAndType(day, type).map(meal => (
                                                    <div key={meal.id} className="bg-emerald-50/50 rounded-md p-2 border border-emerald-100 group/item relative">
                                                        <p className="text-xs font-medium text-gray-900 pr-4 leading-tight">{meal.recipe_name}</p>
                                                        <button
                                                            onClick={() => handleDeleteMeal(meal.id)}
                                                            className="absolute top-1 right-1 opacity-0 group-hover/item:opacity-100 p-0.5 hover:text-red-600 transition-all"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                ))}
                                                {getMealsForDateAndType(day, type).length === 0 && (
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedSlot({ date: day, mealType: type });
                                                            setShowAddModal(true);
                                                        }}
                                                        className="h-full flex items-center justify-center border-2 border-dashed border-gray-100 rounded-md hover:border-emerald-200 hover:bg-emerald-50/30 transition-all py-4"
                                                    >
                                                        <Plus className="w-4 h-4 text-gray-300" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Meal Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-emerald-50">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Add to Plan</h3>
                                <p className="text-xs text-emerald-700 font-medium">
                                    {selectedSlot && `${format(selectedSlot.date, 'EEEE, MMM d')} • ${selectedSlot.mealType}`}
                                </p>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-emerald-100 rounded-full transition-colors">
                                <X className="w-5 h-5 text-emerald-600" />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="relative mb-6">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search recipes..."
                                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                />
                            </div>

                            <div className="max-h-[300px] overflow-y-auto pr-2 flex flex-col gap-2">
                                {recipes.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase())).map(recipe => (
                                    <button
                                        key={recipe.id}
                                        onClick={() => handleAddMeal(recipe.id)}
                                        className="flex items-center gap-3 p-3 text-left border border-gray-100 rounded-xl hover:bg-emerald-50 hover:border-emerald-200 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-emerald-100">
                                            <ChefHat className="w-5 h-5 text-gray-500 group-hover:text-emerald-600" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-bold text-gray-900">{recipe.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                                    <Clock className="w-3 h-3" />
                                                    {(recipe.prep_time || 0) + (recipe.cook_time || 0)}m
                                                </div>
                                                <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                                    <Users className="w-3 h-3" />
                                                    {recipe.servings} servings
                                                </div>
                                            </div>
                                        </div>
                                        <Plus className="w-4 h-4 text-gray-300 group-hover:text-emerald-600" />
                                    </button>
                                ))}
                                {recipes.length === 0 && (
                                    <div className="text-center py-8">
                                        <ChefHat className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                                        <p className="text-sm text-gray-500">No recipes found. Generate some first!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MealPlanner;
