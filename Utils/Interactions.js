import Interaction from "../Models/interactionModel.js"


export const registerInteraction = async (userModel, productModel, feedbackType) =>{
    try{

        const weights = {
            favorite: 1.5,
            wishlist: 1.0,
            view: 0.5,
            read: 2.0,
            purchase: 2.0
        };

        // Upsert atómico: crea el documento si no existe, o lo trae si ya existe.
        // Evita la race condition del patrón findOne → create que causaba E11000.
        const interaction = await Interaction.findOneAndUpdate(
            { user_id: userModel, product_id: productModel },
            { $setOnInsert: { read: 0, favorite: 0, wishlist: 0, purchase: 0, view: 0 } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // Marcar el tipo de interacción actual
        interaction[feedbackType] = 1;

        // Recalcular score sumando todos los campos activos
        let total_score = 0;
        for (const [key, weight] of Object.entries(weights)) {
            if (interaction[key] === 1) {
                total_score += weight;
            }
        }

        interaction.score = ((total_score / 7.0) * 5.0).toFixed(2);
        await interaction.save();

    }catch (err){

        console.error("Error al registrar la interaccion", err);
        
    }
}