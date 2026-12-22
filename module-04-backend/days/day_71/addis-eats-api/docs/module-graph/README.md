# Required hand-drawn module graph

The assignment asks for a hand-drawn graph that is photographed and committed. The text below is the reference layout to copy by hand; it is not a substitute for the required photograph.

```text
                         AppModule
                            |
          +-----------------+------------------+
          |                 |                  |
      ConfigModule     LoggingModule    NotificationsQueueModule
          |                                    |
          +----------------+-------------------+
                           |
       +-------------------+------------------------------+
       |                   |                |             |
    AuthModule      RestaurantsModule   SupportModule  Diagnostics
       |                   |
       |              ImagesModule
       |                   |
       |              StorageModule
       |
       +---------- DishesModule
       |                |
       +------------ OrderModule -------- NotificationsModule
                           |
                    OrdersGateway
                           |
                 NotificationsWorkerModule
                           |
                  BullMQ / Redis workers

 SecurityProbeModule -> AuthModule
 DishesModule -> RestaurantsModule, AuthModule, ImagesModule
 OrderModule -> AuthModule, RestaurantsModule, DishesModule, NotificationsModule
 NotificationsWorkerModule -> NotificationsQueueModule, NotificationsModule,
                               OrderModule, SupportModule, RestaurantsModule
```

## What to commit

1. Draw the modules as boxes on paper.
2. Draw arrows from each module to the modules it imports. Keep `AppModule` at the top.
3. Photograph the drawing clearly, with all labels readable.
4. Save the photograph in this folder as `day-70-module-graph.jpg` or `day-70-module-graph.png`.
5. Commit the photograph on the `day_70` branch.

Do not commit this README as if it were the required photograph. The image must be your own hand-drawn work.
