import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { urlConfig } from '../../config';
import './SearchPage.css';

function SearchPage() {
    // Task 1: Define state variables
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedCondition, setSelectedCondition] = useState('');
    const [ageRange, setAgeRange] = useState(20);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const categories = ['Living', 'Bedroom', 'Bathroom', 'Kitchen', 'Office'];
    const conditions = ['New', 'Like New', 'Older'];

    const navigate = useNavigate();

    // Task 2: Fetch search results from API
    const handleSearch = async () => {
        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams();

            if (searchQuery.trim()) {
                params.append('name', searchQuery.trim());
            }

            if (selectedCategory) {
                params.append('category', selectedCategory);
            }

            if (selectedCondition) {
                params.append('condition', selectedCondition);
            }

            params.append('age_years', ageRange);

            const url = `${urlConfig.backendUrl}/api/search?${params.toString()}`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }

            const data = await response.json();
            setSearchResults(data);

        } catch (err) {
            console.error('Search error:', err);
            setError('Unable to fetch search results. Please try again.');
            setSearchResults([]);
        } finally {
            setLoading(false);
        }
    };

    // Task 6: Navigate to Details Page
    const goToDetailsPage = (productId) => {
        navigate(`/details/${productId}`);
    };

    return (
        <div className="container mt-5 search-page">
            <h2 className="text-center mb-4">Search Gifts</h2>

            <div className="row justify-content-center">
                <div className="col-md-8">

                    <div className="filter-section mb-3 p-3 border rounded">
                        <h5>Filters</h5>

                        <div className="d-flex flex-column">

                            {/* Task 3: Category Dropdown */}
                            <label htmlFor="category" className="form-label">
                                Category
                            </label>

                            <select
                                id="category"
                                className="form-select mb-3"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="">All Categories</option>

                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>

                            {/* Task 3: Condition Dropdown */}
                            <label htmlFor="condition" className="form-label">
                                Condition
                            </label>

                            <select
                                id="condition"
                                className="form-select mb-3"
                                value={selectedCondition}
                                onChange={(e) => setSelectedCondition(e.target.value)}
                            >
                                <option value="">All Conditions</option>

                                {conditions.map((condition) => (
                                    <option key={condition} value={condition}>
                                        {condition}
                                    </option>
                                ))}
                            </select>

                            {/* Task 4: Age Range Slider */}
                            <label htmlFor="ageRange" className="form-label">
                                Maximum Age: {ageRange} Years
                            </label>

                            <input
                                type="range"
                                id="ageRange"
                                className="form-range"
                                min="0"
                                max="20"
                                value={ageRange}
                                onChange={(e) => setAgeRange(Number(e.target.value))}
                            />

                        </div>
                    </div>

                    {/* Task 7: Search Input */}
                    <div className="input-group mb-4">
                        <input
                            type="text"
                            className="form-control search-input"
                            placeholder="Search for a gift..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />

                        {/* Task 8: Search Button */}
                        <button
                            className="btn btn-primary search-button"
                            onClick={handleSearch}
                            disabled={loading}
                        >
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {/* Task 5: Display Search Results */}
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {!loading && !error && searchResults.length === 0 && (
                        <div className="alert alert-warning no-results">
                            No products found.
                        </div>
                    )}

                    <div className="row">
                        {searchResults.map((gift) => (
                            <div
                                className="col-md-6 col-lg-4 mb-4"
                                key={gift.id || gift._id}
                            >
                                <div
                                    className="card search-result-card h-100"
                                    onClick={() => goToDetailsPage(gift.id || gift._id)}
                                >
                                    <div className="search-image-placeholder">
                                        {gift.image ? (
                                            <img
                                                src={gift.image}
                                                alt={gift.name}
                                                className="search-result-image"
                                            />
                                        ) : (
                                            <div className="no-image-available">
                                                No Image Available
                                            </div>
                                        )}
                                    </div>

                                    <div className="card-body">
                                        <h5 className="card-title">{gift.name}</h5>

                                        <p className="card-text">
                                            <strong>Category:</strong> {gift.category}
                                        </p>

                                        <p className="card-text">
                                            <strong>Condition:</strong> {gift.condition}
                                        </p>

                                        <p className="card-text">
                                            <strong>Age:</strong> {gift.age_years} Years
                                        </p>

                                        <button
                                            className="btn btn-outline-primary"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                goToDetailsPage(gift.id || gift._id);
                                            }}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}

export default SearchPage;