// src/upgrades.js

const UPGRADES = {
    // Tier 1 Upgrades
    'reduced-upkeep-1': {
        name: 'Cost Optimization I',
        description: 'Reduces upkeep for all services by 10%.',
        cost: 250,
        tier: 1,
        apply: (state) => {
            state.upgrades.upkeepModifier = 0.9;
        },
    },
    'increased-capacity-1': {
        name: 'Capacity Boost I',
        description: 'Increases capacity for all services by 15%.',
        cost: 300,
        tier: 1,
        apply: (state) => {
            state.upgrades.capacityModifier = 1.15;
        },
    },
    'faster-processing-1': {
        name: 'Processing Speed I',
        description: 'Increases request processing speed by 10%.',
        cost: 200,
        tier: 1,
        apply: (state) => {
            state.upgrades.processingSpeedModifier = 1.1;
        },
    },

    // Tier 2 Upgrades
    'reduced-upkeep-2': {
        name: 'Cost Optimization II',
        description: 'Reduces upkeep for all services by an additional 15%.',
        cost: 750,
        tier: 2,
        dependencies: ['reduced-upkeep-1'],
        apply: (state) => {
            state.upgrades.upkeepModifier = 0.75;
        },
    },
    'increased-capacity-2': {
        name: 'Capacity Boost II',
        description: 'Increases capacity for all services by an additional 20%.',
        cost: 800,
        tier: 2,
        dependencies: ['increased-capacity-1'],
        apply: (state) => {
            state.upgrades.capacityModifier = 1.35;
        },
    },
    'cache-efficiency-1': {
        name: 'Cache Efficiency I',
        description: 'Increases cache hit rate by 10%.',
        cost: 600,
        tier: 2,
        dependencies: ['faster-processing-1'],
        apply: (state) => {
            state.upgrades.cacheHitRateModifier = 1.1;
        },
    },

    // Tier 3 Upgrades
    'auto-scaling': {
        name: 'Auto-Scaling',
        description: 'Automatically adds a new Compute instance when load is high.',
        cost: 2000,
        tier: 3,
        dependencies: ['increased-capacity-2'],
        apply: (state) => {
            state.upgrades.autoScaling = true;
        },
    },
    'ddos-mitigation': {
        name: 'DDoS Mitigation',
        description: 'Reduces reputation loss from malicious attacks by 50%.',
        cost: 1500,
        tier: 3,
        dependencies: ['reduced-upkeep-2'],
        apply: (state) => {
            state.upgrades.ddosMitigation = 0.5;
        },
    },
};

class UpgradesManager {
    constructor(state) {
        this.state = state;
        this.initializeUpgrades();
    }

    initializeUpgrades() {
        this.state.upgrades = {
            purchased: new Set(),
            upkeepModifier: 1.0,
            capacityModifier: 1.0,
            processingSpeedModifier: 1.0,
            cacheHitRateModifier: 1.0,
            autoScaling: false,
            ddosMitigation: 1.0,
        };
    }

    getAvailableUpgrades() {
        return Object.entries(UPGRADES).filter(([id, upgrade]) => {
            if (this.state.upgrades.purchased.has(id)) {
                return false;
            }
            if (upgrade.dependencies) {
                return upgrade.dependencies.every(dep => this.state.upgrades.purchased.has(dep));
            }
            return true;
        });
    }

    purchaseUpgrade(upgradeId) {
        const upgrade = UPGRADES[upgradeId];
        if (!upgrade || this.state.money < upgrade.cost) {
            return false;
        }

        const availableUpgrades = this.getAvailableUpgrades();
        if (!availableUpgrades.some(([id]) => id === upgradeId)) {
            return false;
        }

        this.state.money -= upgrade.cost;
        this.state.upgrades.purchased.add(upgradeId);
        upgrade.apply(this.state);

        // Re-calculate capacities and other stats for existing services
        this.state.services.forEach(service => {
            service.updateCapacity();
        });

        this.updateUpgradesUI();
        return true;
    }

    updateUpgradesUI() {
        const upgradesContainer = document.getElementById('upgrades-container');
        if (!upgradesContainer) return;

        upgradesContainer.innerHTML = '';
        const availableUpgrades = this.getAvailableUpgrades();

        availableUpgrades.forEach(([id, upgrade]) => {
            const isPurchased = this.state.upgrades.purchased.has(id);
            const canAfford = this.state.money >= upgrade.cost;

            const button = document.createElement('button');
            button.className = `upgrade-btn tier-${upgrade.tier} ${isPurchased ? 'purchased' : ''} ${!canAfford && !isPurchased ? 'disabled' : ''}`;
            button.onclick = () => this.purchaseUpgrade(id);
            button.disabled = isPurchased || !canAfford;

            button.innerHTML = `
                <div class="upgrade-name">${upgrade.name}</div>
                <div class="upgrade-cost">$${upgrade.cost}</div>
                <div class="upgrade-description">${upgrade.description}</div>
            `;
            upgradesContainer.appendChild(button);
        });
    }
}
