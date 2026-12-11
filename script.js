console.log('script.js підключено');

const animals = [
    { 
        name: 'Золотистий ретривер',
        species: 'dog',
        ageYears: 2,
        speciesLabel: 'Собака',
        image: 'assets/img/dog.jpg',
        alt: 'Золотистий ретривер на прогулянці',
        description: 'Дружелюбна та активна собака для всієї родини.',
        size: 'large',
        sizeLabel: 'Великий'
    },
    {
        name: 'Шотландська висловуха',
        species: 'cat',
        ageYears: 4,
        speciesLabel: 'Кішка',
        image: 'assets/img/cat.jpg',
        alt: 'Сіра шотландська висловуха кішка',
        description: 'Спокійна, лагідна та дуже затишна кішка.',
        size: 'medium',
        sizeLabel: 'Середній'
    },
    {
       name: 'Хвилястий папуга',
        species: 'parrot',
        ageYears: 1,
        speciesLabel: 'Папуга',
        image: 'assets/img/parrot.jpg',
        alt: 'Яскравий зелений хвилястий папуга',
        description: "Товариський та грайливий птах із яскравим пір'ям.",
        size: 'small',
        sizeLabel: 'Малий' 
    }
];

const listContainer = document.querySelector('#pets-list');
const staticCards = listContainer.querySelectorAll('.card');

for (const card of staticCards) 
{
    card.remove();
}

// Створює картки тварин із масиву даних і додає їх до каталогу.
function renderAnimals(pets) 
{
    for (const animal of pets) 
    {
        const card = document.createElement('article');
        card.classList.add('card');
        card.dataset.species = animal.species;

        if (animal.ageYears < 3) 
        {
            card.classList.add('young');
        } 
        else 
        {
            card.classList.add('adult');
        }

        const title = document.createElement('h3');
        title.textContent = animal.name;

        const sizeBadge = document.createElement('span');
        sizeBadge.classList.add('size-badge', `size-badge--${animal.size}`);
        sizeBadge.textContent = animal.sizeLabel;

        const image = document.createElement('img');
        image.src = animal.image;
        image.alt = animal.alt;

        const speciesText = document.createElement('p');
        speciesText.textContent = `Вид: ${animal.speciesLabel}`;

        const description = document.createElement('p');
        description.textContent = animal.description;

        card.append(title, sizeBadge, image, speciesText, description);
        listContainer.append(card);
    }
}

renderAnimals(animals);

const petsCount = document.querySelector('#pets-count');
petsCount.textContent = `Кількість тварин у каталозі: ${animals.length}`;

// Пошук і підрахунок тварин заданого виду.
function showAnimalsBySpecies(selectedSpecies) 
{
    let count = 0;

    console.log(`Тварини виду "${selectedSpecies}":`);

    for (const animal of animals) 
    {
        if (animal.species === selectedSpecies) 
        {
            console.log(animal.name);
            count++;
        }
    }

    console.log(`Кількість знайдених тварин: ${count}`);
}

showAnimalsBySpecies('cat');

// Класифікація тварин за умовною віковою межею у 3 роки.
function classifyAnimalsByAge() 
{
    console.log('Класифікація тварин за віком:');

    for (const animal of animals) 
    {
        if (animal.ageYears < 3) 
        {
            console.log(`${animal.name} (${animal.ageYears} р.) — молода тварина`);
        } 
        else 
        {
            console.log(`${animal.name} (${animal.ageYears} р.) — доросла тварина`);
        }
    }
}

classifyAnimalsByAge();

// Перетворення віку тварин з років у місяці.
const ageInMonths = years => years * 12;

console.log('Вік тварин у місяцях:');

for (const animal of animals) 
{
    console.log(`${animal.name}: ${animal.ageYears} р. = ${ageInMonths(animal.ageYears)} міс.`);
}
