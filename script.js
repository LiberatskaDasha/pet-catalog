console.log('script.js підключено');

const animals = [
    { name: 'Золотистий ретривер', species: 'dog', ageYears: 2},
    { name: 'Шотландська висловуха', species: 'cat', ageYears: 4},
    { name: 'Хвилястий папуга', species: 'parrot', ageYears: 1}
]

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
