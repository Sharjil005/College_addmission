import styles from './StepIndicator.module.css';

const StepIndicator = ({ currentStep, steps }) => {
    return (
        <div className={styles.container}>
            {steps.map((step, index) => {
                const isCompleted = index + 1 < currentStep;
                const isActive = index + 1 === currentStep;

                return (
                    <div key={index} className={styles.stepWrapper}>
                        <div className={styles.step}>
                            <div
                                className={`${styles.circle} ${isCompleted ? styles.completed : isActive ? styles.active : ''
                                    }`}
                            >
                                {isCompleted ? '✓' : index + 1}
                            </div>
                            <span className={`${styles.label} ${isActive ? styles.activeLabel : ''}`}>
                                {step}
                            </span>
                        </div>
                        {index < steps.length - 1 && (
                            <div
                                className={`${styles.connector} ${isCompleted ? styles.completedConnector : ''
                                    }`}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default StepIndicator;
