// ========================================
// SMART PG FINDER - Smart Scoring Engine
// ========================================

const Scoring = {
    // Weights (sum = 100)
    WEIGHTS: {
        budget: 25,
        floodSafety: 20,
        safety: 20,
        transport: 15,
        services: 10,
        reviews: 10
    },

    calculateScore(pg, preferences = {}) {
        const scores = {
            budget: this._budgetScore(pg.rent, preferences.maxBudget),
            floodSafety: this._floodScore(pg.floodZone),
            safety: this._safetyScore(pg),
            transport: this._transportScore(pg.distances),
            services: this._servicesScore(pg.distances),
            reviews: this._reviewScore(pg.averageRating, pg.reviewCount)
        };

        let totalScore = 0;
        for (const [key, weight] of Object.entries(this.WEIGHTS)) {
            totalScore += (scores[key] / 100) * weight;
        }

        return {
            total: Math.round(totalScore),
            breakdown: scores
        };
    },

    _budgetScore(rent, maxBudget) {
        if (!maxBudget || !rent) return 50;
        if (rent <= maxBudget * 0.7) return 100;
        if (rent <= maxBudget * 0.85) return 85;
        if (rent <= maxBudget) return 70;
        if (rent <= maxBudget * 1.1) return 40;
        if (rent <= maxBudget * 1.2) return 20;
        return 5;
    },

    _floodScore(zone) {
        switch (zone) {
            case 'safe': return 100;
            case 'moderate': return 50;
            case 'high': return 10;
            default: return 60;
        }
    },

    _safetyScore(pg) {
        let score = 0;
        const features = pg.facilities || {};
        if (features.cctv) score += 25;
        if (features.securityGuard) score += 25;
        if (features.powerBackup) score += 25;
        if (features.waterSupply) score += 25;
        return score;
    },

    _transportScore(distances) {
        if (!distances) return 50;
        let score = 0;
        // Bus stop: ideal < 300m
        if (distances.busStop !== undefined) {
            if (distances.busStop <= 0.3) score += 50;
            else if (distances.busStop <= 0.5) score += 35;
            else if (distances.busStop <= 1) score += 20;
            else score += 5;
        } else { score += 25; }
        // Metro: ideal < 1km
        if (distances.metro !== undefined) {
            if (distances.metro <= 0.5) score += 50;
            else if (distances.metro <= 1) score += 35;
            else if (distances.metro <= 2) score += 20;
            else score += 5;
        } else { score += 25; }
        return score;
    },

    _servicesScore(distances) {
        if (!distances) return 50;
        let score = 0;
        let count = 0;
        // Hospital: ideal < 1km
        if (distances.hospital !== undefined) {
            count++;
            if (distances.hospital <= 0.5) score += 100;
            else if (distances.hospital <= 1) score += 75;
            else if (distances.hospital <= 2) score += 50;
            else score += 20;
        }
        // Grocery: ideal < 500m
        if (distances.grocery !== undefined) {
            count++;
            if (distances.grocery <= 0.3) score += 100;
            else if (distances.grocery <= 0.5) score += 75;
            else if (distances.grocery <= 1) score += 50;
            else score += 20;
        }
        // Police: ideal < 2km
        if (distances.police !== undefined) {
            count++;
            if (distances.police <= 1) score += 100;
            else if (distances.police <= 2) score += 70;
            else if (distances.police <= 3) score += 40;
            else score += 15;
        }
        return count > 0 ? Math.round(score / count) : 50;
    },

    _reviewScore(avgRating, reviewCount) {
        if (!reviewCount || reviewCount === 0) return 50; // neutral if no reviews
        const ratingScore = (avgRating / 5) * 100;
        // Confidence factor: more reviews = more reliable
        const confidence = Math.min(reviewCount / 10, 1);
        return Math.round(ratingScore * confidence + 50 * (1 - confidence));
    },

    getScoreClass(score) {
        if (score >= 70) return 'score-high';
        if (score >= 40) return 'score-medium';
        return 'score-low';
    },

    getScoreLabel(score) {
        if (score >= 80) return 'Excellent';
        if (score >= 70) return 'Great';
        if (score >= 55) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Below Average';
    },

    rankPGs(pgs, preferences = {}) {
        return pgs
            .map(pg => ({
                ...pg,
                score: this.calculateScore(pg, preferences)
            }))
            .sort((a, b) => b.score.total - a.score.total);
    }
};

export default Scoring;
