export default function showHelp() {
    console.log(
        `
        Chester v1.0

        A collaborative API client for developers. 

        USAGE: 
            chester  <command> [options]

            COMMANDS: 
            workspace:list              List all workspaces
            workspace:create            Create a workspace

            collection:list             List collections
            collection:create           Create a collection

            request:list                List requests
            request:run <id>            Execute a request
            request:duplicate <id>      Duplicate a request

            environment:list            List environments

        OPITONS:

            -h, --help                  Show help
            -v, --version               Show version

        EXAMPLES:
            chester request:list        list request 
            chester r:l                 list request
            chester request:run 15      run a request
            chester r:r 15              run a request
            chester workspace:create    create a workspace
            chester w:c                 create a workspace

        Documentation:
            https://github.com/JulianAnturi/chester
          

        `
    )
}