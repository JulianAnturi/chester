import blessed from 'blessed';

export default class AuthorizationRenderer {

    constructor(view) {
        this.view = view;
    }

    renderAuthorizationOptions(parent) {

        const {
            options,
            state
        } = this.view;

        options.forEach((option, index) => {

            const focused =
                state.focus === index;

            blessed.box({
                parent,
                top: 2 + index,
                left: 2,
                width: '70%',
                height: 1,
                content:
                    `${focused ? '>' : ' '} ${option.label}`
            });
        });

        blessed.box({
            parent,
            bottom: 1,
            left: 2,
            width: '90%',
            height: 1,
            content:
                '↑/↓ Navigate | Enter Select | Esc Cancel'
        });
    }

    renderAuthorizationSummary(parent) {

        const {
            options,
            selectedType,
            config,
            statusMessage
        } = this.view;

        const option = options.find(
            opt => opt.value === selectedType
        );

        const typeLabel =
            option?.label ?? selectedType;

        blessed.box({
            parent,
            top: 2,
            left: 2,
            width: '90%',
            height: 1,
            content: `Type: ${typeLabel}`
        });

        if (selectedType === 'basic') {

            blessed.box({
                parent,
                top: 4,
                left: 2,
                width: '90%',
                height: 1,
                content:
                    `Username: ${config.username}`
            });

            blessed.box({
                parent,
                top: 5,
                left: 2,
                width: '90%',
                height: 1,
                content:
                    `Password: ${'*'.repeat(
                        config.password?.length ?? 0
                    )}`
            });
        }

        if (selectedType === 'none') {

            blessed.box({
                parent,
                top: 4,
                left: 2,
                width: '90%',
                height: 1,
                content: 'No authentication'
            });
        }

        if (statusMessage) {

            blessed.box({
                parent,
                top: 7,
                left: 2,
                width: '90%',
                height: 1,
                content: statusMessage
            });
        }

        blessed.box({
            parent,
            bottom: 1,
            left: 2,
            width: '90%',
            height: 1,
            content:
                'Enter: Edit | Esc: Back'
        });
    }

}