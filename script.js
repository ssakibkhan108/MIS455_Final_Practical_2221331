
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const limitInput = document.getElementById("limit-input");
const resultsContainer = document.getElementById("results-container");
const showAllWrapper = document.getElementById("show-all-wrapper");
const showAllBtn = document.getElementById("show-all-btn");
const loadingSpinner = document.getElementById("loading-spinner");
const statusBar = document.getElementById("status-bar");
const statusText = document.getElementById("status-text");
const initialPlaceholder = document.getElementById("initial-placeholder");


let allFetchedMeals = [];
let currentDisplayedCount = 0;


searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const typedText = searchInput.value.trim();
  const requestedLimit = parseInt(limitInput.value, 10);

  if (!typedText || isNaN(requestedLimit) || requestedLimit < 1) {
    alert("Please enter a valid meal name and a number of results (minimum 1).");
    return;
  }

  clearPreviousSearch();
  window.scrollTo({ top: 0, behavior: "smooth" });

  await searchMealsFromAPI(typedText, requestedLimit);
});


function clearPreviousSearch() {
  resultsContainer.innerHTML = "";
  allFetchedMeals = [];
  currentDisplayedCount = 0;
  initialPlaceholder.classList.add("hidden");
  showAllWrapper.classList.add("hidden");
  statusBar.classList.add("hidden");
  loadingSpinner.classList.remove("hidden");
}


async function searchMealsFromAPI(typedText, requestedLimit) {
  const endpointUrl = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(typedText)}`;

  try {
    const response = await fetch(endpointUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    loadingSpinner.classList.add("hidden");

   
    if (!data.meals) {
      statusBar.classList.remove("hidden");
      statusText.textContent = `No meals found matching "${typedText}". Try searching another meal.`;
      return;
    }

    allFetchedMeals = data.meals;

  
    const initialMealsToShow = allFetchedMeals.slice(0, requestedLimit);
    displayMeals(initialMealsToShow);
    currentDisplayedCount = initialMealsToShow.length;

    updateStatusBanner(typedText);

    if (allFetchedMeals.length > currentDisplayedCount) {
      const remaining = allFetchedMeals.length - currentDisplayedCount;
      showAllBtn.textContent = `SHOW ALL (${remaining} More Meals)`;
      showAllWrapper.classList.remove("hidden");
    } else {
      showAllWrapper.classList.add("hidden");
    }
  } catch (error) {
    loadingSpinner.classList.add("hidden");
    statusBar.classList.remove("hidden");
    statusText.textContent = "Failed to fetch meals from TheMealDB API. Please try again.";
    console.error("Fetch Error:", error);
  }
}


showAllBtn.addEventListener("click", () => {
  const remainingMeals = allFetchedMeals.slice(currentDisplayedCount);
  displayMeals(remainingMeals);
  currentDisplayedCount = allFetchedMeals.length;


  showAllWrapper.classList.add("hidden");
  updateStatusBanner(searchInput.value.trim());
});


function updateStatusBanner(searchTerm) {
  statusBar.classList.remove("hidden");
  statusText.textContent = `Showing ${currentDisplayedCount} of ${allFetchedMeals.length} meal(s) for "${searchTerm}"`;
}


function displayMeals(mealsList) {
  mealsList.forEach((meal) => {
    const mealCard = document.createElement("article");
    mealCard.className =
      "meal-card bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col";

    mealCard.innerHTML = `
     
      <div class="relative h-56 w-full overflow-hidden bg-slate-200">
        <img
          src="${meal.strMealThumb}"
          alt="${meal.strMeal}"
          class="meal-card-img w-full h-full object-cover"
          loading="lazy"
        />
      
        <span class="absolute top-3 left-3 bg-slate-900/85 text-white text-xs font-mono font-semibold px-2.5 py-1 rounded-md shadow">
          Meal ID: ${meal.idMeal}
        </span>
       
        <span class="absolute top-3 right-3 bg-amber-600 text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow">
          ${meal.strCategory || "Recipe"}
        </span>
      </div>

    
      <div class="p-5 flex-grow flex flex-col">
        
        <div class="mb-3">
          <span class="text-xs font-bold uppercase tracking-wider text-amber-600">
            Meal Title (${meal.strArea || "Global"} Cuisine)
          </span>
          <h3 class="text-xl font-extrabold text-slate-900 mt-0.5">
            ${meal.strMeal}
          </h3>
          <p class="text-xs text-slate-500 mt-0.5">
            Meal Name: <span class="font-medium text-slate-700">${meal.strMeal}</span> | ID: <span class="font-mono">${meal.idMeal}</span>
          </p>
        </div>

    
        <div class="mt-auto pt-3 border-t border-slate-100">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Cooking Instruction:
          </h4>
          <div class="instructions-box text-sm text-slate-600 leading-relaxed pr-2 whitespace-pre-line">
            ${meal.strInstructions}
          </div>
        </div>
      </div>
    `;

    resultsContainer.appendChild(mealCard);
  });
}