function ConteneurLiens() {

	//this.infinity       = isMin ? Infinity : -Infinity;
	//this.compare        = isMin ? "<" : ">";
	this.liens          = new Array();
	this.sommets        = new Array();
    this.solutions      = new Array();
	this.debut          = null;
	this.fin            = null;
    this.visited        = new Array();
    //this.isMin          = isMin;
    this.solution       = false;
    this.infinite       = false;
    this.infiniteList   = new Array();
    this.traces         = new Array();
    //this.traceLevel     = 1;
    this.lastIndex      = 1;
}

ConteneurLiens.prototype = {

	ajouterLien : function(lien) {
		this.liens.push(lien);
	},

    supprimerLien : function(lien) {
		var index = this.liens.indexOf(lien);
		if(index >= 0) {
			this.liens.splice(index, 1);
			return true;
		}

		return false;
	},
        
    supprimerSommet : function(sommet) {
		var index = this.sommets.indexOf(sommet);
		if(index >= 0) {
			var liens = this.getPrecedents(sommet).concat(this.getSuivants(sommet));
			for(lien of liens)
				this.liens.splice(this.liens.indexOf(lien), 1);
			this.sommets.splice(index, 1);
			return liens;
		}

		return null;
	},
        
	getPrecedents : function(sommet) {
		var result = new Array();

		for(var lien of this.liens)
			if(lien.suivant == sommet)
				result.push(lien);

		return result;
	},

	getSuivants : function(sommet) {
		var result = new Array();

		for(var lien of this.liens)
			if(lien.precedent == sommet)
				result.push(lien);

		return result;
	},

	ajouterSommet : function() {
		var sommet = new Sommet(this.lastIndex, Infinity);
		this.sommets.push(sommet);
        //alert(sommet.index + " - " + sommet.coutTotal);
        this.lastIndex++;
		return sommet;
                
	},

    initialiserCoutsTotaux : function() {
        for(var sommet of this.sommets)
            sommet.coutTotal = this.isMin ? Infinity : -Infinity;
    },

	getSommetByIndex : function(index) {
		for(var sommet of this.sommets)
			if(sommet.index === index)
				return sommet;

		return null;
	},

	setDebut: function(sommet) { // Recevoir directement l'objet
        this.debut = sommet;
        this.resetColor();
        return this.debut;
    },
    
    setFin: function(sommet) { // Recevoir directement l'objet  
        this.fin = sommet;
        this.resetColor();
        return this.fin;
    },
    calculerCoutMinimal: function(sommet) {
        var coutMin = Infinity;
        var successeurs = this.getSuivants(sommet);
        
        // Formule: vi(k) = min [v(i,j) + vj(k-1)] pour tous les successeurs j
        for (var lien of successeurs) {
            var coutCandidat = lien.cout + lien.suivant.coutTotal;
            if (coutCandidat < coutMin) {
                coutMin = coutCandidat;
                sommet.suivantOptimal = lien.suivant; // Pour tracer le chemin
            }
        }
        
        return coutMin === Infinity ? Infinity : coutMin;
    },

	main: function() {
        // S'assurer que isMin est défini
        if (this.isMin === undefined) {
            this.setIsMin(true); // Par défaut minimisation
        }
        
        this.initialiserCoutsTotaux();
        
        if (this.debut != null && this.fin != null) {
            this.fin.coutTotal = 0; // CORRECT - destination = 0
            this.ajouterTrace(this.fin, 0);
            
            // Algorithme de Bellman-Kalaba corrigé
            var changed = true;
            var iteration = 0;
            var maxIterations = this.sommets.length;
            
            while (changed && iteration < maxIterations) {
                changed = false;
                iteration++;
                
                // Pour chaque sommet (sauf la destination)
                for (var sommet of this.sommets) {
                    if (sommet === this.fin) continue; // Ignorer la destination
                    
                    var ancienCout = sommet.coutTotal;
                    var nouveauCout = this.calculerCoutMinimal(sommet);
                    
                    if (nouveauCout < sommet.coutTotal) {
                        sommet.coutTotal = nouveauCout;
                        this.ajouterTrace(sommet, nouveauCout);
                        changed = true;
                        
                        if (sommet === this.debut) {
                            this.solution = true;
                        }
                    }
                }
            }
            
            this.colorResult();
            if (this.infinite) this.colorInfinite();
            return this.solution;
        }
        return false;
    },

	traiter : function(l_aTraiter) {
        var _l = l_aTraiter;
        var l = new Array();
        var trouve=false;
        while(_l.length > 0){
            for(var e of _l){
                var l_p = this.getPrecedents(e);
                for(var lien of l_p){
                    if(!this.getInfiniteLoop(e,lien.precedent)){
                        var precedent = lien.precedent;
                        var aTraiter = e;
                        //if()
                        if(eval((aTraiter.coutTotal + lien.cout) + this.compare + precedent.coutTotal)){
                            precedent.coutTotal = aTraiter.coutTotal + lien.cout;
                            precedent.suivant = aTraiter;
                            this.ajouterTrace(precedent,precedent.coutTotal, lien);
                            if(precedent != this.debut)
                                l.push(precedent);
                            else
                                this.solution=true;
                        }
                    }
                    else{
                        //alert("boucle infinie" + lien.precedent.index + "->" + lien.suivant.index);
                        this.infinite=true;
                    }
                }
            }
            this.clearArray(_l);
            this.copyArray(l,_l);
            this.clearArray(l);
        }
            //return trouve;
	},
        
        copyArray : function(i,o){
            for(var e of i){
                o.push(e);
            }
            return o;
        },
        
        clearArray : function(a){
            while(a.length > 0)
                a.pop();
            return a;
        },
        
        getInfiniteLoop: function(actual,toFind){
            var a = actual;
            var t = false;
            var l = new Array();
            while(t == false && a!=null){
                if(a.index == toFind.index)
                    t = true;
                l.push(a);
                a = a.suivant;
            }
            if(t==true){
                this.infiniteList.push(l);
            }
            return t;
        },
        
        getTitle : function(){
            var text = this.isMin ? "Minimisation" : "Maximisation";
            return text;
        },
        
        setIsMin: function(isMin) {
            this.isMin = isMin;
            this.infinity = isMin ? Infinity : -Infinity;
            this.compare = isMin ? "<" : ">";
            // Réinitialiser les variables
            this.solution = false;
            this.infinite = false;
            this.traces = [];
            this.solutions = [];
            this.infiniteList = [];
        },
        
        setView : function (view){
            this.view = view;
        },
        
        resetColor: function() {
            // CORRECTION: utiliser 'of' au lieu de 'in'
            for (var s of this.sommets) { 
                s.color = {r: 156, g: 156, b: 200}; // Couleur par défaut
            }
            
            if (this.debut != null) {
                this.debut.color = {r: 0, g: 255, b: 0}; // Vert pour début
            }
            
            if (this.fin != null) {
                this.fin.color = {r: 0, g: 0, b: 255}; // Bleu pour fin
            }
        },
        
        colorResult: function() {
            if (this.solution == true) {
                // Réinitialiser les coûts pour l'animation
                this.initialiserCoutsTotaux();
                this.fin.coutTotal = 0;
                
                // Commencer l'animation des coûts
                this.animationCout(0);
            } else {
                alert("Aucune solution possible trouvée");
            }
        },
        
        ajouterTrace : function(sommet, cout, lien) {
		this.traces.push({
			sommet : sommet,
			cout   : cout,
                        lien   : lien
		});
	},

        getTraces : function() {
            this.traces.sort(function(a, b) {
                return a.niveau > b.niveau;
            });

            return this.traces;
        },

        trouverLien: function(sommetSource, sommetDestination) {
            for (var lien of this.liens) {
                if (lien.precedent === sommetSource && lien.suivant === sommetDestination) {
                    return lien;
                }
            }
            return null;
        },
        
        animationColor: function(index) {
            if (index < this.cheminSolution.length) {
                var sommet = this.cheminSolution[index];
                
                // Colorer le sommet en vert (solution)
                sommet.color = {
                    r: 0,
                    g: 255,
                    b: 0
                };
                
                // Ajouter à la liste des solutions
                this.solutions.push(sommet);
                
                // Colorer le lien vers le sommet suivant
                if (index < this.cheminSolution.length - 1) {
                    var sommetSuivant = this.cheminSolution[index + 1];
                    var lien = this.trouverLien(sommet, sommetSuivant);
                    if (lien) {
                        lien.actualtrace = true;
                    }
                }
                
                // Rafraîchir l'affichage
                this.view.refresh();
                
                // Continuer avec le sommet suivant
                var ts = this;
                setTimeout(function() {
                    ts.animationColor(index + 1);
                }, 1000); // Délai de 1 seconde entre chaque sommet
                
            } else {
                // Animation terminée, afficher le résultat final
                this.afficherResultatFinal();
            }
        },
        
        animationCout: function(i) {
            if (i < this.traces.length) {
                // Appliquer le coût de cette étape
                this.traces[i].sommet.coutTotal = this.traces[i].cout;
                
                // Colorer le lien en cours de traitement
                if (this.traces[i].lien != null) {
                    this.traces[i].lien.actualtrace = true;
                }
                
                // Rafraîchir l'affichage
                this.view.refresh();
                
                // Désactiver la coloration du lien
                if (this.traces[i].lien != null) {
                    this.traces[i].lien.actualtrace = false;
                }
                
                // Passer à l'étape suivante avec un délai
                var ts = this;
                setTimeout(function() {
                    ts.animationCout(i + 1);
                }, 800); // Délai de 800ms entre chaque étape
                
            } else {
                // Animation des coûts terminée, commencer l'animation du chemin
                this.animationCheminSolution();
            }
        },

        animationCheminSolution: function() {
            // Construire le chemin optimal
            var cheminOptimal = this.getCheminOptimal();
            
            if (cheminOptimal && cheminOptimal.length > 0) {
                // Stocker le chemin pour l'animation
                this.cheminSolution = cheminOptimal;
                this.solutions = []; // Réinitialiser
                
                // Commencer l'animation du chemin
                this.animationColor(0);
            } else {
                // Pas de chemin trouvé, colorer les cycles infinis s'il y en a
                this.colorInfinite();
            }
        },

        afficherResultatFinal: function() {
            // Colorer les cycles infinis s'il y en a
            this.colorInfinite();
            
            // Préparer les indices pour l'affichage
            var indexes = this.solutions.map(function(sommet) {
                return sommet.getSommet();
            });
            
            // Afficher le chemin solution
            DisplaySolutions(indexes);
            
            // Afficher le coût total
            if (this.debut && this.debut.coutTotal !== Infinity) {
                console.log("Coût total du chemin optimal: " + this.debut.coutTotal);
                alert("Chemin optimal trouvé avec un coût de " + this.debut.coutTotal);
            }
        },

        getCheminOptimal: function() {
            if (!this.solution || this.debut.coutTotal === Infinity) {
                return null;
            }
            
            var chemin = [];
            var sommetActuel = this.debut;
            var maxIterations = this.sommets.length; // Éviter les boucles infinies
            var iterations = 0;
            
            // Reconstituer le chemin de la source vers la destination
            while (sommetActuel != null && iterations < maxIterations) {
                chemin.push(sommetActuel);
                
                if (sommetActuel === this.fin) {
                    break; // Arrivé à destination
                }
                
                sommetActuel = sommetActuel.suivantOptimal;
                iterations++;
            }
            
            // Vérifier que le chemin est complet
            if (chemin.length > 0 && chemin[chemin.length - 1] === this.fin) {
                return chemin;
            } else {
                console.error("Erreur: chemin incomplet ou cyclique détecté");
                return null;
            }
        },
        
        colorInfinite: function() {
            // Colorer les sommets impliqués dans des cycles infinis
            for (var i of this.infiniteList) {
                for (var s of i) {
                    s.color = {
                        r: 255,
                        g: 0,
                        b: 0
                    };
                }
            }
            
            // Rafraîchir l'affichage final
            this.view.refresh();
        },

        resetLinkTraces: function() {
            for (var lien of this.liens) {
                lien.actualtrace = false;
            }
        },

        reinitialiser: function() {
            this.solution = false;
            this.infinite = false;
            this.traces = [];
            this.solutions = [];
            this.infiniteList = [];
            this.cheminSolution = [];
            
            // Réinitialiser les couleurs
            this.resetColor();
            this.resetLinkTraces();
            
            // Réinitialiser les coûts
            for (var sommet of this.sommets) {
                sommet.coutTotal = Infinity;
                sommet.suivantOptimal = null;
            }
        },
        
}