function DisplaySolutions(solutions) {
    if (solutions && solutions.length > 0) {
        var message = "🎯 CHEMIN OPTIMAL TROUVÉ:\n\n";
        message += solutions.join(" → ");
        message += "\n\n✅ Animation terminée !";
        alert(message);
    } else {
        alert("❌ Aucun chemin optimal trouvé");
    }
}