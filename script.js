let cityInput = document.querySelector('.city-input');
let searchBtn = document.querySelector('.search-btn');
let weatherInfo = document.querySelector('.weather-info');
let notFoundSection = document.querySelector('.not-found');
let searchCitySection = document.querySelector('.search-city');
let countryTxt = document.querySelector('.country-txt');
let tempTxt = document.querySelector('.temp-txt');
let conditionTxt = document.querySelector('.condition-txt');
let humidityValueTxt = document.querySelector('.humidity-value-txt');
let windValueTxt = document.querySelector('.wind-value-txt');
let weatherSummaryImg = document.querySelector('.weather-summary-img');
let currentDateTxt = document.querySelector('.current-date-txt');
let forecastItemsContainer = document.querySelector('.forecast-items-container');

let apiKey = ''


searchBtn.addEventListener('click', () => {
    if(cityInput.value.trim() != '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
    }
})

cityInput.addEventListener('keydown', (event) => {
    if(event.key == 'Enter' && cityInput.value.trim() != '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
    }
})

async function getFetchData(endPoint, city) {
    let apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`

    let response = await fetch(apiUrl);
    return response.json();
}

function getCurrentDate() {
    let currentDate = new Date();
    let options = {
        weekday : 'short',
        day : '2-digit',
        month : 'short'
    }
    return currentDate.toLocaleDateString('en-GB', options);
}
function getWeatherIcon(id) {
    if(id <= 232) return 'thunderstorm.svg'
    if(id <= 321) return 'drizzle.svg';
    if(id <= 531) return 'rain.svg';
    if(id <= 622) return 'snow.svg';
    if(id <= 781) return 'atomsphere.svg';
    if(id <= 800) return 'clear.svg';
    else return 'clouds.svg';
}

async function updateWeatherInfo(city) {
    let weatherData = await getFetchData('weather', city);
    if(weatherData.cod != 200) {
        showDisplaySection(notFoundSection);
        return
    }
    // console.log(weatherData);
    let {
        name : country,
        main : {temp, humidity},
        weather : [{id, main}],
        wind : {speed}
    } = weatherData;

    countryTxt.textContent = country;
    tempTxt.textContent = Math.round(temp) + ' °C';
    humidityValueTxt.textContent = humidity + " %";
    windValueTxt.textContent = speed + " M/s";
    conditionTxt.textContent = main;
    currentDateTxt.textContent = getCurrentDate();
    weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`
    await updateForecastesInfo(city);
    showDisplaySection(weatherInfo);
}

async function updateForecastesInfo(city) {
    const forecastsData = await getFetchData('forecast', city);
    let timeTaken = '12:00:00';
    let todayDate = new Date().toISOString().split('T')[0];
    forecastItemsContainer.innerHTML = '';

    forecastsData.list.forEach(forecastWeather => {
        if(forecastWeather.dt_txt.includes(timeTaken) && !forecastWeather.dt_txt.includes(todayDate)) {
            updateForecastesItems(forecastWeather);
            console.log(forecastWeather);
        }
    })

}

function updateForecastesItems(weatherData) {
    console.log(weatherData);
    let {
        dt_txt : date,
        weather : [{id}],
        main : {temp} 
    } = weatherData;

    let dateTaken = new Date(date)
    let dateOptions = {
        day : '2-digit',
        month : 'short'
    }

    let dateResult = dateTaken.toLocaleDateString('en-US', dateOptions);
    let forecastItems = `
        <div class="forecast-items">
            <h5 class="forecast-items-date regular-txt">${dateResult}</h5> 
            <img src="assets/weather/${getWeatherIcon(id)}" alt="" class="forecast-item-img">
            <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5> 
        </div>`

    forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItems);
}

function showDisplaySection(section) {
    [weatherInfo, searchCitySection, notFoundSection].forEach(section => section.style.display = 'none');

    section.style.display = 'flex';
}