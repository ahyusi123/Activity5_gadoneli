import '../../App.css'
export default function Card({name, description})
{
    return(
        <div ClassName ="card">
            <h1>{name}</h1>
            <p>{description}</p>
        </div>
    );
}